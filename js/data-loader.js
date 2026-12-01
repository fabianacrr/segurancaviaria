const roadLoads = new Map();

function loadRoadData(uf) {
  if (!roadStates.includes(uf))
    return Promise.reject(new Error("Estado inválido"));
  if (roadData.data[uf]) return Promise.resolve(roadData.data[uf]);
  if (!roadLoads.has(uf)) {
    const request = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      // Scripts clássicos também funcionam ao abrir o index.html diretamente.
      script.src = new URL("data/roads/" + uf + ".js", document.baseURI).href;
      script.onload = () => {
        script.remove();
        if (roadData.data[uf]) resolve(roadData.data[uf]);
        else reject(new Error("Base ausente para " + uf));
      };
      script.onerror = () => {
        script.remove();
        reject(new Error("Não foi possível carregar a base de " + uf));
      };
      document.head.appendChild(script);
    }).catch((error) => {
      roadLoads.delete(uf);
      throw error;
    });
    roadLoads.set(uf, request);
  }
  return roadLoads.get(uf);
}
