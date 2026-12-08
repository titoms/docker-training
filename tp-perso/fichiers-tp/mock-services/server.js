// Simule les microservices Lopcommerce (GED + Online) appelés par l'API, pour les tests en local.
// Aucune dépendance npm : module http natif.
const http = require("http");
const { randomUUID } = require("crypto");

const PORT = process.env.PORT || 3000;
const uploads = new Map();

const routes = {
  "POST /ged/drive/upload": (req, body) => {
    const guid = randomUUID();
    uploads.set(guid, { taille: body.length, date: new Date().toISOString() });
    return { guid, success: true };
  },
  "POST /ged/drive/association/create": () => ({ status: "OK", excecuteMessage: "mock" }),
  "POST /ged/drive/information/update": () => ({ status: "OK", excecuteMessage: "mock" }),
  "GET /ged/repositories/document-type": () => ({ data: [] }),
  "GET /ged/drive/association/documents": () => ({ data: [] }),
  "POST /online/mail/send": () => ({ isSuccess: true, message: "mail simulé (non envoyé)" }),
  "GET /uploads": () => Object.fromEntries(uploads),
  "GET /health": () => ({ status: "ok" }),
};

http.createServer((req, res) => {
  const chunks = [];
  req.on("data", c => chunks.push(c));
  req.on("end", () => {
    const body = Buffer.concat(chunks);
    const path = req.url.split("?")[0];
    const handler = routes[`${req.method} ${path}`];
    const status = handler ? 200 : 404;
    const payload = handler ? handler(req, body) : { error: `route non simulée : ${req.method} ${path}` };

    const preview = req.headers["content-type"]?.startsWith("application/json") ? body.toString().slice(0, 300) : `${body.length} octets`;
    console.log(`${new Date().toISOString()} ${req.method} ${req.url} -> ${status} | ${preview}`);

    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(payload));
  });
}).listen(PORT, () => console.log(`Mock GED/Online à l'écoute sur ${PORT}`));
