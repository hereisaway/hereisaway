import { writeFileSync, mkdirSync } from 'node:fs';
const TOKEN = process.env.GITHUB_TOKEN;
const LOGIN = process.env.GH_LOGIN || 'hereisaway';
if (!TOKEN) { console.error('GITHUB_TOKEN missing'); process.exit(0); }
async function gql(query, variables){
  const r = await fetch('https://api.github.com/graphql', {method:'POST', headers:{'Authorization':'Bearer '+TOKEN,'Content-Type':'application/json','User-Agent':'stats-bot'}, body: JSON.stringify({query, variables})});
  const j = await r.json();
  if (j.errors) throw new Error(JSON.stringify(j.errors));
  return j.data;
}
async function main(){
  const from = new Date(Date.now()-365*24*3600*1000).toISOString();
  const to = new Date().toISOString();
  const q = 'query($login:String!,$from:DateTime!,$to:DateTime!){ user(login:$login){ name followers{totalCount} repositories(first:100, ownerAffiliations:[OWNER], isFork:false){ totalCount nodes{ stargazerCount languages(first:10){edges{size node{name color}}} } } contributionsCollection(from:$from,to:$to){ totalCommitContributions totalPullRequestContributions totalIssueContributions totalPullRequestReviewContributions contributionCalendar{ totalContributions weeks{ contributionDays{ contributionCount } } } } } }';
  const data = await gql(q, {login:LOGIN, from, to});
  const u = data.user;
  let stars = 0; const langs = {};
  for (const n of u.repositories.nodes){ stars += n.stargazerCount; for (const e of n.languages.edges){ langs[e.node.name] = (langs[e.node.name]||0) + e.size; } }
  const cc = u.contributionsCollection;
  const days = cc.contributionCalendar.weeks.reduce((a,w)=>a.concat(w.contributionDays), []).slice(-7);
  const thisWeek = days.reduce((a,d)=>a+d.contributionCount,0);
  const topLangs = Object.entries(langs).sort((a,b)=>b[1]-a[1]).slice(0,6).map(function(e){return {n:e[0], s:e[1]};});
  const totalLang = topLangs.reduce((a,x)=>a+x.s,0);
  const d = { login: LOGIN, name: u.name, updated: new Date().toISOString().slice(0,10), followers: u.followers.totalCount, repos: u.repositories.totalCount, stars: stars, commits: cc.totalCommitContributions, prs: cc.totalPullRequestContributions, issues: cc.totalIssueContributions, reviews: cc.totalPullRequestReviewContributions, totalContributions: cc.contributionCalendar.totalContributions, thisWeek: thisWeek, topLangs: topLangs, totalLang: totalLang };
  mkdirSync('assets', { recursive: true });
  for (const theme of ['light','dark']){ writeFileSync('assets/stats-'+theme+'.svg', buildCard(d, theme)); }
  console.log('stats updated for', LOGIN);
}
const buildCard = function buildCard(d, theme){
  var dark = theme === "dark";
  var bg = dark ? "#0d1117" : "#ffffff";
  var border = dark ? "#30363d" : "#d0d7de";
  var text = dark ? "#e6edf3" : "#1f2328";
  var sub = dark ? "#8b949e" : "#57606a";
  var W = 860, H = 290, pad = 28;
  function esc(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }
  function fmt(n){ if(n>=1000){ var k=n/1000; return (k>=10?k.toFixed(0):k.toFixed(1)).replace(/\.0$/,"")+"k"; } return String(n); }
  function langColor(n){ var m={"C++":"#f34b7d","C":"#555555","Python":"#3572A5","Rust":"#dea584","Shell":"#89e051","HIP":"#4F5D95","HTML":"#e34c26","Jupyter Notebook":"#DA5B0B","CUDA":"#3A4E3A","Go":"#00ADD8","JavaScript":"#f1e05a","TypeScript":"#3178c6","Java":"#b07219","CMake":"#DA3434","Dockerfile":"#384d54"}; return m[n] || "#8b949e"; }
  var stats = [
    [d.commits,"Commits"],[d.prs,"Pull Requests"],[d.issues,"Issues"],[d.reviews,"Reviews"],
    [d.totalContributions,"Total Contributions"],[d.thisWeek,"This Week"],[d.stars,"Stars"],[d.followers,"Followers"]
  ];
  var cols = 4, colW = (W - pad*2)/cols;
  var p = [];
  p.push('<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Helvetica,Arial,sans-serif">');
  p.push('<rect x="0.5" y="0.5" width="'+(W-1)+'" height="'+(H-1)+'" rx="14" fill="'+bg+'" stroke="'+border+'"/>');
  p.push('<text x="'+pad+'" y="44" font-size="18" font-weight="700" fill="'+text+'">@'+esc(d.login)+' · GitHub Stats</text>');
  p.push('<text x="'+(W-pad)+'" y="44" text-anchor="end" font-size="12" fill="'+sub+'">'+esc(d.updated||"")+'</text>');
  for(var i=0;i<stats.length;i++){
    var row = Math.floor(i/cols), col = i%cols;
    var cx = pad + colW*(col+0.5);
    var vy = row===0 ? 104 : 182;
    p.push('<text x="'+cx+'" y="'+vy+'" text-anchor="middle" font-size="30" font-weight="700" fill="'+text+'">'+fmt(stats[i][0])+'</text>');
    p.push('<text x="'+cx+'" y="'+(vy+22)+'" text-anchor="middle" font-size="13" fill="'+sub+'">'+esc(stats[i][1])+'</text>');
  }
  var ly0 = 236;
  p.push('<text x="'+pad+'" y="'+ly0+'" font-size="13" font-weight="600" fill="'+sub+'">Top Languages</text>');
  var barY = ly0 + 12, barH = 12, availW = W - pad*2;
  var shown = d.topLangs.slice(0,5);
  var shownSum = shown.reduce(function(a,x){return a+x.s;},0);
  var otherSize = Math.max(0, d.totalLang - shownSum);
  var denom = (shownSum + otherSize) || 1;
  var x = pad;
  var segs = shown.map(function(l){return {name:l.n, size:l.s, color:langColor(l.n)};});
  if(otherSize>0) segs.push({name:"Other", size:otherSize, color: dark?"#30363d":"#d0d7de"});
  for(var s=0;s<segs.length;s++){
    var w = availW * segs[s].size/denom;
    p.push('<rect x="'+x+'" y="'+barY+'" width="'+Math.max(0,w).toFixed(2)+'" height="'+barH+'" fill="'+segs[s].color+'"/>');
    x += w;
  }
  var lgY = barY + barH + 22, lx = pad;
  for(var q=0;q<segs.length;q++){
    var pct = Math.round(segs[q].size/denom*100);
    p.push('<circle cx="'+(lx+5)+'" cy="'+(lgY-4)+'" r="5" fill="'+segs[q].color+'"/>');
    var label = segs[q].name+" "+pct+"%";
    p.push('<text x="'+(lx+16)+'" y="'+lgY+'" font-size="12" fill="'+sub+'">'+esc(label)+'</text>');
    lx += 16 + label.length*7 + 22;
  }
  p.push('</svg>');
  return p.join("");
};
main().catch(function(e){ console.error(e); process.exit(1); });