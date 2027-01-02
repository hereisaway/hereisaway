import { writeFileSync } from 'node:fs';

const TOKEN = process.env.STATS_TOKEN || process.env.GITHUB_TOKEN;
const LOGIN = process.env.STATS_LOGIN || 'hereisaway';
if (!TOKEN) {
  console.error('Missing STATS_TOKEN / GITHUB_TOKEN');
  process.exit(1);
}

const ENDPOINT = 'https://api.github.com/graphql';
const headers = {
  authorization: `bearer ${TOKEN}`,
  'content-type': 'application/json',
  'user-agent': 'hereisaway-profile-stats',
};

async function gql(query, variables) {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers,
    body: JSON.stringify({ query, variables }),
  });
  const body = await res.json();
  if (!res.ok || body.errors) {
    throw new Error(`GraphQL ${res.status}: ${JSON.stringify(body.errors ?? body)}`);
  }
  return body.data;
}

const iso = (d) => d.toISOString();

async function fetchProfile(login) {
  const { user } = await gql(
    `query($login:String!){ user(login:$login){ name login createdAt } }`,
    { login },
  );
  if (!user) throw new Error(`No such user: ${login}`);
  return user;
}

async function fetchContributions(login, startYear, now) {
  let commits = 0;
  let reviews = 0;
  const dayMap = new Map();
  const endYear = now.getUTCFullYear();

  for (let y = startYear; y <= endYear; y++) {
    const from = iso(new Date(Date.UTC(y, 0, 1)));
    const to = y === endYear ? iso(now) : iso(new Date(Date.UTC(y, 11, 31, 23, 59, 59)));
    const { user } = await gql(
      `query($login:String!,$from:DateTime!,$to:DateTime!){
        user(login:$login){ contributionsCollection(from:$from,to:$to){
          totalCommitContributions
          totalPullRequestReviewContributions
          contributionCalendar { weeks { contributionDays { date weekday contributionCount } } }
        } }
      }`,
      { login, from, to },
    );
    const c = user.contributionsCollection;
    commits += c.totalCommitContributions;
    reviews += c.totalPullRequestReviewContributions;
    for (const w of c.contributionCalendar.weeks) {
      for (const d of w.contributionDays) {
        dayMap.set(d.date, { weekday: d.weekday, count: d.contributionCount });
      }
    }
  }

  const days = [...dayMap.entries()]
    .map(([date, v]) => ({ date, ...v }))
    .sort((a, b) => (a.date < b.date ? -1 : 1));
  return { commits, reviews, days };
}

async function fetchAuthoredTotals(login) {
  const { user } = await gql(
    `query($login:String!){ user(login:$login){
      issues { totalCount }
      pullRequests(states: MERGED) { totalCount }
    } }`,
    { login },
  );
  return { mergedPrs: user.pullRequests.totalCount, issues: user.issues.totalCount };
}

async function fetchContributedTo(login) {
  const { user } = await gql(
    `query($login:String!){ user(login:$login){
      repositoriesContributedTo(first:1, includeUserRepositories:false,
        contributionTypes:[COMMIT,PULL_REQUEST,ISSUE,PULL_REQUEST_REVIEW]){ totalCount }
    } }`,
    { login },
  );
  return user.repositoriesContributedTo.totalCount;
}

async function fetchAuthoredCommits(login) {
  const res = await fetch(`https://api.github.com/search/commits?q=author:${encodeURIComponent(login)}&per_page=1`, {
    headers: { ...headers, accept: 'application/vnd.github.cloak-preview+json' },
  });
  const body = await res.json();
  if (!res.ok) throw new Error(`search/commits ${res.status}: ${body.message ?? ''}`);
  return body.total_count;
}

// --- Languages from the author's actual PR diffs (lines added) ---
// Skip repos that are unrelated to AI-infra (e.g. undergrad smart-car course projects) and
// the profile / notes repos, and skip test / docs files.
const EXCLUDE_REPOS = new Set([
  'bxhsiman/buptsmartcartask2',
  'bxhsiman/buptsmartcarlearning',
  'hereisaway/hereisaway',
  'hereisaway/pegainfer-work-notes',
  'hereisaway/vllm-ascend-contrib-analysis',
  'hereisaway/minicpm5-contribution-analysis',
  'datawhalechina/hello-rocm',
]);

const LANG_BY_EXT = {
  py: 'Python', c: 'C', h: 'C', cpp: 'C++', cc: 'C++', cxx: 'C++', hpp: 'C++', hh: 'C++',
  cu: 'Cuda', cuh: 'Cuda', rs: 'Rust', go: 'Go', js: 'JavaScript', jsx: 'JavaScript',
  ts: 'TypeScript', tsx: 'TypeScript', sh: 'Shell', bash: 'Shell', hip: 'HIP', metal: 'Metal',
  s: 'Assembly', java: 'Java', kt: 'Kotlin', proto: 'Protocol Buffer', ipynb: 'Jupyter Notebook',
  cmake: 'CMake', html: 'HTML', css: 'CSS', lua: 'Lua', rb: 'Ruby', swift: 'Swift',
};
const SKIP_EXT = new Set([
  'md', 'rst', 'txt', 'json', 'yaml', 'yml', 'toml', 'ini', 'cfg', 'lock', 'svg', 'png', 'jpg',
  'jpeg', 'gif', 'csv', 'tsv', 'j2', 'bin', 'safetensors', 'gitignore', 'dockerignore',
]);
const LANG_COLORS = {
  Python: '#3572A5', Rust: '#dea584', 'C++': '#f34b7d', C: '#555555', Cuda: '#3A4E3A',
  Shell: '#89e051', Go: '#00ADD8', JavaScript: '#f1e05a', TypeScript: '#3178c6', HIP: '#4F5D95',
  Metal: '#8f14e9', Assembly: '#6E4C13', Java: '#b07219', HTML: '#e34c26',
};

function skipPath(fn) {
  return (
    /(^|\/)(tests?|testing)\//i.test(fn) ||
    /(^|\/)(\.buildkite|\.github|\.gitlab|\.claude|ci|\.ci|recipes?|examples?|samples?|docs?|benchmarks?|third[_-]?party|vendor)\//i.test(fn) ||
    /(^|\/)test_[^/]*$/i.test(fn) ||
    /_test\.[A-Za-z0-9]+$/i.test(fn) ||
    /\.test\.[A-Za-z0-9]+$/i.test(fn)
  );
}

function skipPrTitle(title) {
  return /^(docs?|chore|ci|build|style|test|release)(\(|:|\s|$)/i.test(title) || /\brecipe/i.test(title);
}

async function fetchPrLanguages(login) {
  const gh = { authorization: `bearer ${TOKEN}`, accept: 'application/vnd.github+json', 'user-agent': 'hereisaway-profile-stats' };

  // 1) list every PR authored by the user (all states)
  const prs = [];
  for (let page = 1; page <= 3; page++) {
    const res = await fetch(
      `https://api.github.com/search/issues?q=is:pr+author:${encodeURIComponent(login)}&per_page=100&page=${page}`,
      { headers: gh },
    );
    const body = await res.json();
    if (!res.ok) throw new Error(`search/issues ${res.status}: ${body.message ?? ''}`);
    for (const it of body.items ?? []) {
      prs.push({ repo: it.repository_url.replace('https://api.github.com/repos/', ''), number: it.number, title: it.title });
    }
    if ((body.items ?? []).length < 100) break;
  }

  // 2) accumulate additions per language across each PR's changed files
  const byAdd = {};
  async function scanPr(p) {
    if (EXCLUDE_REPOS.has(p.repo.toLowerCase())) return;
    if (skipPrTitle(p.title || '')) return;
    for (let page = 1; page <= 5; page++) {
      const res = await fetch(
        `https://api.github.com/repos/${p.repo}/pulls/${p.number}/files?per_page=100&page=${page}`,
        { headers: gh },
      );
      if (res.status !== 200) return;
      const files = await res.json();
      if (!Array.isArray(files) || files.length === 0) return;
      for (const f of files) {
        const fn = f.filename;
        if (skipPath(fn)) continue;
        const m = fn.match(/\.([A-Za-z0-9]+)$/);
        const ext = m ? m[1].toLowerCase() : '';
        if (!ext || SKIP_EXT.has(ext)) continue;
        const lang = LANG_BY_EXT[ext];
        if (!lang) continue;
        byAdd[lang] = (byAdd[lang] || 0) + (f.additions || 0);
      }
      if (files.length < 100) return;
    }
  }
  for (let i = 0; i < prs.length; i += 8) {
    await Promise.all(prs.slice(i, i + 8).map((p) => scanPr(p).catch(() => {})));
  }

  const total = Object.values(byAdd).reduce((a, b) => a + b, 0) || 1;
  return Object.entries(byAdd)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name, add]) => ({
      name,
      pct: Math.round((add / total) * 1000) / 10,
      color: LANG_COLORS[name] ?? null,
    }));
}

function calculateStreaks(days) {
  let longest = 0;
  let run = 0;
  for (const d of days) {
    if (d.count > 0) {
      run += 1;
      longest = Math.max(longest, run);
    } else {
      run = 0;
    }
  }
  let current = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].count > 0) current += 1;
    else if (i === days.length - 1) continue;
    else break;
  }
  return { currentStreak: current, longestStreak: longest };
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function buildWeek(days) {
  const last7 = days.slice(-7);
  const md = (s) => {
    const t = new Date(`${s}T00:00:00Z`);
    return `${MONTHS[t.getUTCMonth()]} ${t.getUTCDate()}`;
  };
  return {
    week: last7.map((d) => ({ day: WEEKDAYS[d.weekday], date: d.date, count: d.count })),
    weekStart: last7.length ? md(last7[0].date) : '',
    weekEnd: last7.length ? md(last7[last7.length - 1].date) : '',
  };
}

async function main() {
  const now = new Date();
  const profile = await fetchProfile(LOGIN);
  const startYear = new Date(profile.createdAt).getUTCFullYear();
  const contributions = await fetchContributions(LOGIN, startYear, now);
  let commits = contributions.commits;
  try {
    commits = await fetchAuthoredCommits(LOGIN);
  } catch (e) {
    console.warn(`authored-commit search failed, using contribution commits: ${e.message}`);
  }
  const authored = await fetchAuthoredTotals(LOGIN);
  const contributedTo = await fetchContributedTo(LOGIN);
  const langs = await fetchPrLanguages(LOGIN);
  const streaks = calculateStreaks(contributions.days);

  const out = {
    name: profile.name || LOGIN,
    login: profile.login,
    commits,
    mergedPrs: authored.mergedPrs,
    issues: authored.issues,
    reviews: contributions.reviews,
    contributedTo,
    ...streaks,
    contribYear: contributions.days.slice(-365).reduce((s, d) => s + d.count, 0),
    ...buildWeek(contributions.days),
    langs,
    updatedAt: iso(now),
  };

  if (!out.contribYear && !out.commits && !out.mergedPrs) {
    console.error('Refusing to write empty stats (token likely lacks permission). Aborting to avoid overwriting good data.');
    process.exit(2);
  }

  writeFileSync('assets/stats-data.json', `${JSON.stringify(out, null, 2)}\n`);
  console.log(
    'wrote assets/stats-data.json',
    JSON.stringify({
      commits: out.commits,
      mergedPrs: out.mergedPrs,
      issues: out.issues,
      reviews: out.reviews,
      contributedTo: out.contributedTo,
      currentStreak: out.currentStreak,
      longestStreak: out.longestStreak,
      contribYear: out.contribYear,
      langs: out.langs.map((l) => `${l.name} ${l.pct}%`),
    }),
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
