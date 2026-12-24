// GitHub Pages 发布：node tools/deploy.mjs
// 需要环境变量 GITHUB_TOKEN（classic token 的 repo 权限，或 fine-grained 的 Contents + Pages 写权限）。
import fs from 'node:fs';
import path from 'node:path';
import https from 'node:https';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const token = process.env.GITHUB_TOKEN || '';
if (!token) {
  console.error('缺少 GITHUB_TOKEN。请先在 PowerShell 里设置：$env:GITHUB_TOKEN = "你的 token"');
  process.exit(1);
}

const argv = process.argv.slice(2);
const arg = (name, fallback) => {
  const index = argv.indexOf(name);
  return index >= 0 ? argv[index + 1] : fallback;
};
const repo = arg('--repo', 'ds-code-practice');
const branchArg = arg('--branch', '');
const ownerArg = arg('--user', '');
let branch = branchArg || 'main';
let owner = ownerArg;

function request(method, urlPath, body) {
  return new Promise((resolve, reject) => {
    const payload = body ? Buffer.from(JSON.stringify(body)) : null;
    const req = https.request(
      {
        hostname: 'api.github.com',
        path: urlPath,
        method,
        headers: {
          'User-Agent': 'ds-code-practice-deploy',
          Accept: 'application/vnd.github+json',
          Authorization: `Bearer ${token}`,
          'X-GitHub-Api-Version': '2022-11-28',
          ...(payload ? { 'Content-Type': 'application/json', 'Content-Length': payload.length } : {})
        },
        timeout: 45000
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          let json = null;
          try {
            json = data ? JSON.parse(data) : null;
          } catch (error) {
            /* 非 JSON 响应 */
          }
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve({ status: res.statusCode, data: json });
            return;
          }
          const message = json?.message || data.slice(0, 400);
          const error = new Error(`${method} ${urlPath} -> ${res.statusCode} ${message}`);
          error.status = res.statusCode;
          error.data = json;
          reject(error);
        });
      }
    );
    req.on('error', reject);
    req.on('timeout', () => req.destroy(new Error('请求超时')));
    if (payload) req.write(payload);
    req.end();
  });
}

function walk(dir, base = dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const absolute = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walk(absolute, base));
    } else {
      out.push({
        absolute,
        relative: path.relative(base, absolute).replace(/\\/g, '/')
      });
    }
  }
  return out;
}

function collectFiles() {
  const files = [];
  ['index.html', 'README.md', '.nojekyll', 'manifest.webmanifest', 'sw.js'].forEach((relative) => {
    const absolute = path.join(root, relative);
    if (fs.existsSync(absolute)) files.push({ absolute, relative });
  });
  ['assets', 'data'].forEach((dir) => {
    const absolute = path.join(root, dir);
    if (!fs.existsSync(absolute)) return;
    walk(absolute, root).forEach((file) => files.push(file));
  });
  ['tools/validate.mjs', 'tools/deploy.mjs'].forEach((relative) => {
    const absolute = path.join(root, relative);
    if (fs.existsSync(absolute)) files.push({ absolute, relative });
  });
  return files;
}

async function main() {
  const me = (await request('GET', '/user')).data;
  owner = owner || me.login;
  console.log(`登录：@${me.login}${owner !== me.login ? '（目标：' + owner + '）' : ''}`);

  let created = false;
  try {
    const info = await request('GET', `/repos/${owner}/${repo}`);
    branch = branchArg || info.data.default_branch || 'main';
    console.log(`仓库已存在：${owner}/${repo}（${branch}）`);
  } catch (error) {
    if (error.status !== 404) throw error;
    console.log(`创建仓库 ${owner}/${repo} …`);
    await request('POST', '/user/repos', {
      name: repo,
      description: '数据结构 · 期末刷题室：37 道期末题库、17 个算法动画、画图答案、AI 参考答案、复习要点与错题回炉。',
      private: false,
      auto_init: true,
      has_issues: false,
      has_wiki: false
    });
    created = true;
    await new Promise((resolve) => setTimeout(resolve, 2200));
    const info = await request('GET', `/repos/${owner}/${repo}`);
    branch = branchArg || info.data.default_branch || branch;
  }

  const files = collectFiles();
  console.log(`准备上传 ${files.length} 个文件…`);
  for (const file of files) {
    const content = fs.readFileSync(file.absolute).toString('base64');
    const remote = file.relative;
    let sha;
    try {
      const current = await request(
        'GET',
        `/repos/${owner}/${repo}/contents/${encodeURIComponent(remote).replace(/%2F/g, '/')}?ref=${encodeURIComponent(branch)}`
      );
      sha = current.data?.sha;
    } catch (error) {
      if (error.status !== 404) throw error;
    }
    const body = { message: `publish ${remote}`, content, branch };
    if (sha) body.sha = sha;
    await request('PUT', `/repos/${owner}/${repo}/contents/${encodeURIComponent(remote).replace(/%2F/g, '/')}`, body);
    console.log(`  ✓ ${remote} (${(fs.statSync(file.absolute).size / 1024).toFixed(1)} KB)`);
  }

  let pagesUrl = `https://${owner.toLowerCase()}.github.io/${repo}/`;
  try {
    const pages = await request('GET', `/repos/${owner}/${repo}/pages`);
    if (pages.data?.html_url) pagesUrl = pages.data.html_url;
    console.log('Pages 已开启：' + pagesUrl);
  } catch (error) {
    if (error.status === 404) {
      console.log('开启 GitHub Pages …');
      try {
        const pages = await request('POST', `/repos/${owner}/${repo}/pages`, {
          source: { branch, path: '/' }
        });
        if (pages.data?.html_url) pagesUrl = pages.data.html_url;
        console.log('Pages 已开启：' + pagesUrl);
      } catch (pagesError) {
        console.log('自动开启 Pages 失败：' + pagesError.message);
        console.log('请手动打开仓库 Settings → Pages → Deploy from a branch → ' + branch + ' / (root) → Save');
      }
    } else {
      console.log('检查 Pages 失败：' + error.message);
    }
  }

  for (let attempt = 0; attempt < 50; attempt += 1) {
    try {
      const pages = await request('GET', `/repos/${owner}/${repo}/pages`);
      const status = pages.data?.status;
      if (status === 'built') {
        pagesUrl = pages.data.html_url || pagesUrl;
        break;
      }
      if (status === 'errored') {
        console.log('Pages 构建失败：' + (pages.data?.error?.message || '未知错误'));
        break;
      }
      if (attempt % 5 === 0) console.log('等待 Pages 构建… (' + (status || 'queue') + ')');
    } catch (error) {
      /* Pages API 偶尔短暂不可用，继续等 */
    }
    await new Promise((resolve) => setTimeout(resolve, 3000));
  }

  if (!pagesUrl.endsWith('/')) pagesUrl += '/';
  console.log('\n==============================================');
  console.log('仓库：https://github.com/' + owner + '/' + repo);
  console.log('网站：' + pagesUrl);
  console.log('首次构建通常 1–3 分钟；如打不开，稍后刷新。');
  console.log('==============================================');
  if (created) console.log('已创建公开仓库；如果希望不公开，请把仓库改为 Private（GitHub Pro 才支持私有 Pages）。');
}

main().catch((error) => {
  console.error('发布失败：', error.message);
  if (error.status === 401) console.error('请检查 GITHUB_TOKEN 是否有效、是否已经过期。');
  if (error.status === 403) console.error('请确认 token 有创建仓库、写入 Contents 和 Pages 的权限，以及仓库是否存在同名冲突。');
  process.exit(1);
});
