"""Build the portable pair of workspaces after installing everyday's dev dependencies."""
from pathlib import Path
import subprocess
import zipfile

root = Path(__file__).resolve().parent
def read(name):
    return (root / name).read_text(encoding="utf-8")

# file: URLs support hash navigation without cross-file history changes.
source = read("agent-workspace-app.mjs").replace("location.search", "location.hash.slice(1)")
before = "chat?'?view=coagents':'?view=helix'"
assert before in source
source = source.replace(before, "chat?'#view=coagents':'#view=helix'")
bundle = subprocess.check_output(
    ["node", "-e", """
    const esbuild = require('../everyday/node_modules/esbuild');
    const result = esbuild.buildSync({
      stdin:{contents:require('node:fs').readFileSync(0,'utf8'), resolveDir:process.cwd()},
      bundle:true,format:'iife',platform:'browser',write:false
    });
    process.stdout.write(result.outputFiles[0].text);
    """], cwd=root, input=source.encode()
).decode()
shell = read("agent-workspace.html").replace('<link rel="icon" href="../favicon.svg">', '')
shell = shell.replace('<link rel="stylesheet" href="agent-studio.css">',
                      '<style>' + read("agent-studio.css") + '</style>')
shell = shell.replace('<script type="module" src="agent-workspace-app.mjs?v=platform"></script>', '')
shell = shell.replace('<link rel="stylesheet" href="agent-native.css">',
                      '<style>' + read("agent-native.css") + '</style>')
bundle = bundle.replace('</script', r'<\/script')
site = 'https://jaysaly-cn.github.io/'
with zipfile.ZipFile(root.parent / 'assets/agent-workspaces.zip', 'w') as archive:
    for name in ['HeliX', 'CoAgents']:
        start = "if(!location.hash)history.replaceState({},'','#view=" + name.lower() + "');"
        page = shell.replace('</body>', '<script>' + start + bundle + '</script></body>')
        page = page.replace('href="../', 'href="' + site)
        page = page.replace('href="agent-steps.html', 'href="' + site + 'demos/agent-steps.html')
        assert not any(s in page for s in ('<script src=', 'type="module"', 'rel="stylesheet"'))
        archive.writestr(zipfile.ZipInfo(name + '.html'), page.encode(), zipfile.ZIP_DEFLATED)
