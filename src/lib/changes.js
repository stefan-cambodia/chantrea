// Tous les changements récents des dépôts du compte, publics et privés, toutes branches,
// pour la page « Derniers commits ».
//
// La liste est lue sur GitHub AU MOMENT OÙ LE SITE EST CONSTRUIT, puis écrite dans la page :
// elle s'affiche donc sans JavaScript, et les moteurs de recherche la lisent.
// Elle se rafraîchit à chaque publication (.github/workflows/deploy.yml : à chaque envoi
// sur main, et plusieurs fois par jour si GitHub lance bien la reconstruction programmée).
//
// Entre deux publications, le script de la page (src/pages/[lang]/whats-new.astro) relit GitHub
// dans le navigateur du visiteur et met à jour les dépôts publics qui ont reçu un envoi depuis.
// Les deux lectures suivent la même règle : garder les deux fichiers d'accord.
//
// Les dépôts du compte (site.config.mjs → github) sont lus, sauf les copies (fork) du projet de
// quelqu'un d'autre et ceux de site.config.mjs → hiddenRepos. Les dépôts PRIVÉS ne sont lus
// qu'avec un jeton personnel, CHANGES_TOKEN (secret du dépôt, voir README.md) : le jeton du
// workflow, GITHUB_TOKEN, ne voit pas les autres dépôts privés. Sans CHANGES_TOKEN, la liste ne contient que les dépôts publics.
// Un changement d'un dépôt privé est affiché sans lien (GitHub refuserait la page aux visiteurs),
// et le navigateur ne peut pas le relire : il garde ceux écrits ici (voir whats-new.astro).
import config from '../../site.config.mjs';

// Tous les changements des DAYS derniers jours, sur toutes les branches de chaque dépôt (pas
// seulement la principale : beaucoup de travail se fait sur des branches avant d'être fusionné).
// Un commit présent sur plusieurs branches d'un dépôt n'est compté qu'une fois. Un commit présent
// dans deux dépôts (un dépôt tiré d'un autre, comme angkor-sources d'angkor) compte dans chacun :
// chaque projet montre tous ses commits (Stefan, 2026-12-10).
export const DAYS = 7;
const API = 'https://api.github.com';
const PARALLEL = 6;

// Jeton personnel en lecture seule : il ouvre aussi les dépôts privés du compte.
const PRIVATE_TOKEN = process.env.CHANGES_TOKEN;

// Lit une adresse de l'API, et toutes ses pages suivantes (en-tête Link, rel="next").
async function api(path) {
  const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'static-site-build' };
  // Dans GitHub Actions, le jeton du workflow évite au moins la limite de 60 lectures par heure.
  const token = PRIVATE_TOKEN || process.env.GITHUB_TOKEN;
  if (token) headers.Authorization = `Bearer ${token}`;
  let url = `${API}${path}`;
  let all = [];
  while (url) {
    let failure;
    let res;
    for (let attempt = 0; attempt < 3; attempt++) {
      if (attempt) await new Promise((resolve) => setTimeout(resolve, attempt * 1500));
      try {
        res = await fetch(url, { headers, signal: AbortSignal.timeout(15000) });
        if (res.status === 409) return all; // dépôt encore vide
        if (res.ok) { failure = null; break; }
        failure = new Error(`GitHub a répondu ${res.status} pour ${url}`);
        if (res.status < 500) break; // limite atteinte, adresse inconnue : réessayer ne sert à rien
      } catch (error) {
        failure = error;
      }
    }
    if (failure) throw failure;
    all = all.concat(await res.json());
    url = /<([^>]+)>;\s*rel="next"/.exec(res.headers.get('link') ?? '')?.[1];
  }
  return all;
}

// Applique fn à chaque élément, PARALLEL à la fois, dans l'ordre.
async function each(list, fn) {
  const out = [];
  for (let i = 0; i < list.length; i += PARALLEL) out.push(...(await Promise.all(list.slice(i, i + PARALLEL).map(fn))));
  return out;
}

// Dependabot (Stefan, 2026-12-04) : ni ses commits, ni ses branches, ni les fusions de ses
// propositions ne sont montrés. Une fusion est la sienne si son message nomme une branche
// dependabot/… (« Merge branch 'dependabot/…' », « Merge pull request #… from …/dependabot/… »)
// ou si la branche fusionnée (2e parent) se termine par un commit de Dependabot
// (« Merge remote-tracking branch 'refs/remotes/pr/25' »).
const BOT = /^dependabot/i;
const byBot = (c) => BOT.test(c.author?.login ?? '') || BOT.test(c.commit.author?.name ?? '');

// Les commits d'un dépôt depuis « since », toutes branches confondues.
async function commitsOf(repo, since) {
  const branches = (await api(`/repos/${repo.full_name}/branches?per_page=100`))
    .filter((b) => !BOT.test(b.name));
  const lists = await each(branches, (b) =>
    api(`/repos/${repo.full_name}/commits?sha=${encodeURIComponent(b.name)}&since=${since}&per_page=100`));
  const all = lists.flat();
  const known = new Map(all.map((c) => [c.sha, c]));
  // Le 2e parent d'une fusion, lu sur GitHub s'il est plus ancien que « since ».
  const parent = async (sha) => known.get(sha) ?? (await api(`/repos/${repo.full_name}/commits/${sha}`))[0];
  const botMerge = async (c) => c.parents?.length > 1
    && (/dependabot\//i.test(c.commit.message || '') || byBot(await parent(c.parents[1].sha)));
  const merges = await each(all, botMerge);
  return all.filter((c, i) => !byBot(c) && !merges[i]).map((c) => ({
    repo: repo.name,
    private: repo.private,
    repoUrl: repo.private ? null : repo.html_url,
    sha: c.sha,
    url: repo.private ? null : c.html_url,
    message: (c.commit.message || '').split('\n')[0].trim(),
    date: c.commit.committer?.date || c.commit.author?.date,
  }));
}

async function load(at) {
  // Avec le jeton personnel, /user/repos donne aussi les dépôts privés ; /users/<compte>/repos
  // ne donne jamais que les publics.
  if (!PRIVATE_TOKEN) console.warn('[Derniers commits] Pas de CHANGES_TOKEN : dépôts publics seulement.');
  const since = new Date(at.getTime() - DAYS * 864e5).toISOString();
  const owner = config.github.toLowerCase();
  const hidden = new Set((config.hiddenRepos ?? []).map((name) => name.toLowerCase()));
  // Un dépôt sans envoi depuis « since » ne peut contenir aucun commit plus récent.
  const repos = (await api(PRIVATE_TOKEN
    ? '/user/repos?per_page=100&sort=pushed&affiliation=owner&visibility=all'
    : `/users/${config.github}/repos?per_page=100&sort=pushed`))
    .filter((r) => r.owner?.login?.toLowerCase() === owner && !r.fork && r.pushed_at >= since)
    .filter((r) => !hidden.has(r.name.toLowerCase()));

  const seen = new Set();
  return (await each(repos, (r) => commitsOf(r, since))).flat()
    .filter((c) => c.date && c.date >= since && !seen.has(`${c.repo} ${c.sha}`) && seen.add(`${c.repo} ${c.sha}`))
    .sort((a, b) => new Date(b.date) - new Date(a.date));
}

let reading;

async function read() {
  // Heure notée AVANT la lecture : le script de la page la compare au dernier envoi de chaque
  // dépôt pour savoir si la liste écrite ici est encore la bonne.
  const at = new Date();
  try {
    return { items: await load(at), failed: false, at };
  } catch (error) {
    if (process.env.CHANGES_REQUIRED) throw error;
    console.warn(`[Derniers commits] Liste non lue sur GitHub : ${error.message}`);
    return { items: [], failed: true, at };
  }
}

/**
 * Les derniers changements : { items, failed, at }.
 * Une seule lecture par construction du site, partagée par les pages de toutes les langues.
 * Si GitHub ne répond pas, la page affiche un message à la place de la liste (failed: true) ;
 * avec CHANGES_REQUIRED=1 (mise à jour programmée), la construction échoue et le site déjà
 * en ligne reste tel quel, avec sa liste précédente.
 */
export function latestChanges() {
  reading ??= read();
  return reading;
}
