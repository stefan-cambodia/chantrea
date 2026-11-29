// Derniers changements des dépôts du compte, publics et privés, pour la page « Derniers commits ».
//
// La liste est lue sur GitHub AU MOMENT OÙ LE SITE EST CONSTRUIT, puis écrite dans la page :
// elle s'affiche donc sans JavaScript, et les moteurs de recherche la lisent.
// Elle se rafraîchit à chaque publication (.github/workflows/deploy.yml : à chaque envoi
// sur main, et plusieurs fois par jour si GitHub lance bien la reconstruction programmée).
//
// Entre deux publications, le script de la page (src/pages/[lang]/whats-new.astro) relit GitHub
// dans le navigateur du visiteur et remplace la liste si un dépôt a reçu un envoi depuis.
// Les deux lectures suivent la même règle : garder les deux fichiers d'accord.
//
// Les dépôts du compte (site.config.mjs → github) sont lus, sauf les copies (fork) du projet de
// quelqu'un d'autre. Les dépôts PRIVÉS ne sont lus qu'avec un jeton personnel, CHANGES_TOKEN
// (secret du dépôt, voir README.md) : le jeton du workflow, GITHUB_TOKEN, ne voit pas les autres
// dépôts privés. Sans CHANGES_TOKEN, la liste ne contient que les dépôts publics.
// Un changement d'un dépôt privé est affiché sans lien (GitHub refuserait la page aux visiteurs),
// et le navigateur ne peut pas le relire : il garde ceux écrits ici (voir whats-new.astro).
import config from '../../site.config.mjs';

export const MAX_CHANGES = 20;
const MAX_REPOS = 12;
const API = 'https://api.github.com';

// Jeton personnel en lecture seule : il ouvre aussi les dépôts privés du compte.
const PRIVATE_TOKEN = process.env.CHANGES_TOKEN;

async function api(path) {
  const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'static-site-build' };
  // Dans GitHub Actions, le jeton du workflow évite au moins la limite de 60 lectures par heure.
  const token = PRIVATE_TOKEN || process.env.GITHUB_TOKEN;
  if (token) headers.Authorization = `Bearer ${token}`;
  let failure;
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt) await new Promise((resolve) => setTimeout(resolve, attempt * 1500));
    try {
      const res = await fetch(`${API}${path}`, { headers, signal: AbortSignal.timeout(15000) });
      if (res.status === 409) return []; // dépôt encore vide
      if (res.ok) return await res.json();
      failure = new Error(`GitHub a répondu ${res.status} pour ${path}`);
      if (res.status < 500) break; // limite atteinte, adresse inconnue : réessayer ne sert à rien
    } catch (error) {
      failure = error;
    }
  }
  throw failure;
}

async function commitsOf(repo) {
  const commits = await api(`/repos/${repo.full_name}/commits?per_page=${MAX_CHANGES}`);
  return commits.map((c) => ({
    repo: repo.name,
    private: repo.private,
    repoUrl: repo.private ? null : repo.html_url,
    sha: c.sha,
    url: repo.private ? null : c.html_url,
    message: (c.commit.message || '').split('\n')[0].trim(),
    date: c.commit.committer?.date || c.commit.author?.date,
  }));
}

async function load() {
  // Avec le jeton personnel, /user/repos donne aussi les dépôts privés ; /users/<compte>/repos
  // ne donne jamais que les publics.
  if (!PRIVATE_TOKEN) console.warn('[Derniers commits] Pas de CHANGES_TOKEN : dépôts publics seulement.');
  const owner = config.github.toLowerCase();
  const hidden = new Set((config.hiddenRepos ?? []).map((name) => name.toLowerCase()));
  const repos = (await api(PRIVATE_TOKEN
    ? '/user/repos?per_page=100&sort=pushed&affiliation=owner&visibility=all'
    : `/users/${config.github}/repos?per_page=100&sort=pushed`))
    .filter((r) => r.owner?.login?.toLowerCase() === owner && !r.fork && r.pushed_at)
    .filter((r) => !(r.private && hidden.has(r.name.toLowerCase())))
    .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at))
    .slice(0, MAX_REPOS);

  // Dépôts parcourus du plus récemment modifié au plus ancien, trois par trois. Un dépôt dont le
  // dernier envoi est plus ancien que le 20e changement déjà trouvé ne peut rien contenir de plus
  // récent : on s'arrête là.
  let list = [];
  for (let i = 0; i < repos.length; i += 3) {
    const found = await Promise.all(repos.slice(i, i + 3).map(commitsOf));
    list = [...list, ...found.flat()]
      .filter((c) => c.date)
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, MAX_CHANGES);
    const next = repos[i + 3];
    if (!next || (list.length >= MAX_CHANGES && new Date(list.at(-1).date) >= new Date(next.pushed_at))) break;
  }
  return list;
}

let reading;

async function read() {
  // Heure notée AVANT la lecture : le script de la page la compare au dernier envoi de chaque
  // dépôt pour savoir si la liste écrite ici est encore la bonne.
  const at = new Date();
  try {
    return { items: await load(), failed: false, at };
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
