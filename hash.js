// 答えの照合。ブラウザでは index.html から読み込みます。
// 答えを変えるときは、次のコマンドの出力を questions.js の hashes に貼り付けます。
//   node hash.js 問題番号 答え [別解...]
function normalize(s) {
  return s.normalize("NFKC").toLowerCase()
    .replace(/[\u30a1-\u30f6]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/[\s。、.!?「」]/g, "");
}
async function hashAnswer(number, answer) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(normalize(answer)), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: enc.encode(`nazo-1/${number}`), iterations: 300000 }, key, 128);
  return [...new Uint8Array(bits)].map(b => b.toString(16).padStart(2, "0")).join("");
}
if (typeof document === "undefined") {
  const [number, ...answers] = process.argv.slice(2);
  Promise.all(answers.map(a => hashAnswer(Number(number), a))).then(h => console.log(JSON.stringify(h)));
}
