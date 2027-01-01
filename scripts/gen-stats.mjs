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
  for (const nn of u.repositories.nodes){ stars += nn.stargazerCount; for (const e of nn.languages.edges){ langs[e.node.name] = (langs[e.node.name]||0) + e.size; } }
  const cc = u.contributionsCollection;
  const weeks = cc.contributionCalendar.weeks;
  const weekly = weeks.map(function(w){ return w.contributionDays.reduce(function(a,x){return a+x.contributionCount;},0); });
  const days = weeks.reduce(function(a,w){return a.concat(w.contributionDays);},[]).slice(-7);
  const thisWeek = days.reduce(function(a,x){return a+x.contributionCount;},0);
  const topLangs = Object.entries(langs).sort(function(a,b){return b[1]-a[1];}).slice(0,6).map(function(e){return {n:e[0], s:e[1]};});
  const totalLang = topLangs.reduce(function(a,x){return a+x.s;},0);
  const d = { login: LOGIN, name: u.name, updated: new Date().toISOString().slice(0,10), followers: u.followers.totalCount, repos: u.repositories.totalCount, stars: stars, commits: cc.totalCommitContributions, prs: cc.totalPullRequestContributions, issues: cc.totalIssueContributions, reviews: cc.totalPullRequestReviewContributions, totalContributions: cc.contributionCalendar.totalContributions, thisWeek: thisWeek, weekly: weekly, topLangs: topLangs, totalLang: totalLang };
  mkdirSync('assets', { recursive: true });
  for (const theme of ['light','dark']){ writeFileSync('assets/stats-'+theme+'.svg', buildCard(d, theme)); }
  console.log('stats updated for', LOGIN);
}
const buildCard = function buildCard(d, theme){
  var dark = theme === "dark";
  var bg     = dark ? "#0d1117" : "#ffffff";
  var panel  = dark ? "#161b22" : "#f6f8fa";
  var border = dark ? "#30363d" : "#d0d7de";
  var text   = dark ? "#e6edf3" : "#1f2328";
  var sub    = dark ? "#8b949e" : "#57606a";
  var acc    = dark ? "#58a6ff" : "#2f6feb";
  var acc2   = dark ? "#bc8cff" : "#8250df";
  var track  = dark ? "#21262d" : "#eaeef2";
  var W = 860, H = 336, pad = 26;
  function esc(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }
  function fmt(n){ if(n>=1000){ var k=n/1000; return (k>=10?k.toFixed(0):k.toFixed(1)).replace(/\.0$/,"")+"k"; } return String(n); }
  function langColor(n){ var m={"C++":"#f34b7d","C":"#555555","Python":"#3572A5","Rust":"#dea584","Shell":"#89e051","HIP":"#4F5D95","HTML":"#e34c26","Jupyter Notebook":"#DA5B0B","CUDA":"#3A4E3A","Go":"#00ADD8","JavaScript":"#f1e05a","TypeScript":"#3178c6","Java":"#b07219","CMake":"#DA3434","Dockerfile":"#384d54"}; return m[n] || "#8b949e"; }
  var p = [];
  p.push('<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Helvetica,Arial,sans-serif">');
  p.push('<defs><linearGradient id="av" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+acc+'"/><stop offset="1" stop-color="'+acc2+'"/></linearGradient>');
  p.push('<clipPath id="barclip"><rect x="'+pad+'" y="266" width="494" height="12" rx="6"/></clipPath></defs>');
  // card bg
  p.push('<rect x="0.5" y="0.5" width="'+(W-1)+'" height="'+(H-1)+'" rx="16" fill="'+bg+'" stroke="'+border+'"/>');
  // header avatar
  p.push('<circle cx="50" cy="44" r="24" fill="url(#av)"/>');
  p.push('<text x="50" y="51" text-anchor="middle" font-size="19" font-weight="700" fill="#ffffff">ZL</text>');
  p.push('<text x="90" y="40" font-size="20" font-weight="700" fill="'+text+'">'+esc(d.name||d.login)+'</text>');
  p.push('<text x="90" y="62" font-size="13" fill="'+sub+'">@'+esc(d.login)+' · AI Infra · 昇腾 / CUDA 双后端</text>');
  p.push('<text x="'+(W-pad)+'" y="44" text-anchor="end" font-size="12" fill="'+sub+'">'+esc(d.updated||"")+'</text>');
  p.push('<line x1="'+pad+'" y1="84" x2="'+(W-pad)+'" y2="84" stroke="'+border+'"/>');
  // chips 2x4
  var stats = [
    [d.commits,"Commits",acc],[d.prs,"Pull Requests",acc2],[d.issues,"Issues",acc],[d.reviews,"Reviews",acc2],
    [d.totalContributions,"Total Contributions",acc],[d.thisWeek,"This Week",acc2],[d.stars,"Stars",acc],[d.followers,"Followers",acc2]
  ];
  var gap = 12, cols = 4, chipW = (W - pad*2 - gap*(cols-1))/cols, chipH = 54;
  var rowY = [100, 164];
  for (var i=0;i<stats.length;i++){
    var r = Math.floor(i/cols), c = i%cols;
    var x = pad + c*(chipW+gap), y = rowY[r];
    p.push('<rect x="'+x.toFixed(1)+'" y="'+y+'" width="'+chipW.toFixed(1)+'" height="'+chipH+'" rx="10" fill="'+panel+'" stroke="'+border+'"/>');
    p.push('<rect x="'+x.toFixed(1)+'" y="'+(y+12)+'" width="4" height="'+(chipH-24)+'" rx="2" fill="'+stats[i][2]+'"/>');
    var cx = x + chipW/2 + 4;
    p.push('<text x="'+cx.toFixed(1)+'" y="'+(y+30)+'" text-anchor="middle" font-size="25" font-weight="700" fill="'+text+'">'+fmt(stats[i][0])+'</text>');
    p.push('<text x="'+cx.toFixed(1)+'" y="'+(y+46)+'" text-anchor="middle" font-size="12" fill="'+sub+'">'+esc(stats[i][1])+'</text>');
  }
  p.push('<line x1="'+pad+'" y1="232" x2="'+(W-pad)+'" y2="232" stroke="'+border+'"/>');
  // languages (left)
  p.push('<text x="'+pad+'" y="256" font-size="13" font-weight="700" fill="'+text+'">Top Languages</text>');
  var shown = d.topLangs.slice(0,5);
  var shownSum = shown.reduce(function(a,x){return a+x.s;},0);
  var otherSize = Math.max(0, d.totalLang - shownSum);
  var denom = (shownSum + otherSize) || 1;
  p.push('<rect x="'+pad+'" y="266" width="494" height="12" rx="6" fill="'+track+'"/>');
  var segs = shown.map(function(l){return {name:l.n, size:l.s, color:langColor(l.n)};});
  if(otherSize>0) segs.push({name:"Other", size:otherSize, color: dark?"#30363d":"#d0d7de"});
  var bx = pad;
  p.push('<g clip-path="url(#barclip)">');
  for (var s=0;s<segs.length;s++){
    var w = 494 * segs[s].size/denom;
    p.push('<rect x="'+bx.toFixed(2)+'" y="266" width="'+Math.max(0,w).toFixed(2)+'" height="12" fill="'+segs[s].color+'"/>');
    bx += w;
  }
  p.push('</g>');
  // legend 3 per line
  for (var q=0;q<segs.length;q++){
    var rr = Math.floor(q/3), cc = q%3;
    var lx = pad + cc*165, ly = 300 + rr*18;
    var pct = Math.round(segs[q].size/denom*100);
    p.push('<circle cx="'+(lx+5)+'" cy="'+(ly-4)+'" r="5" fill="'+segs[q].color+'"/>');
    p.push('<text x="'+(lx+16)+'" y="'+ly+'" font-size="12" fill="'+sub+'">'+esc(segs[q].name+"  "+pct+"%")+'</text>');
  }
  // activity (right)
  var rx0 = 560, rW = W - pad - rx0, cTop = 266, cBot = 312, cH = cBot - cTop;
  p.push('<text x="'+rx0+'" y="256" font-size="13" font-weight="700" fill="'+text+'">Contributions · 近 12 周</text>');
  p.push('<text x="'+(W-pad)+'" y="256" text-anchor="end" font-size="12" fill="'+sub+'">本周 '+d.thisWeek+'</text>');
  var wk = (d.weekly && d.weekly.length) ? d.weekly.slice(-12) : [];
  var n = wk.length;
  if (n>0){
    var maxV = Math.max.apply(null, wk.concat([1]));
    var bgap = 4, barW = (rW - (n-1)*bgap)/n;
    for (var k=0;k<n;k++){
      var bh = wk[k]/maxV*cH; if(bh<2 && wk[k]>0) bh=2;
      var bxx = rx0 + k*(barW+bgap), byy = cBot - bh;
      var isLast = (k===n-1);
      p.push('<rect x="'+bxx.toFixed(2)+'" y="'+byy.toFixed(2)+'" width="'+barW.toFixed(2)+'" height="'+bh.toFixed(2)+'" rx="2" fill="'+(isLast?acc:track)+'"/>');
    }
    p.push('<line x1="'+rx0+'" y1="'+cBot+'" x2="'+(W-pad)+'" y2="'+cBot+'" stroke="'+border+'"/>');
  }
  p.push('</svg>');
  return p.join("");
};
main().catch(function(e){ console.error(e); process.exit(1); });