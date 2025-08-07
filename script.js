const sourateSelect = document.getElementById("sourateSelect");
const lecteurSelect = document.getElementById("lecteurSelect");
const versetsDiv = document.getElementById("versets");

fetch("https://api.alquran.cloud/v1/surah")
  .then(res => res.json())
  .then(data => {
    data.data.forEach(sourate => {
      const option = document.createElement("option");
      option.value = sourate.number;
      option.textContent = `${sourate.number}. ${sourate.englishName} (${sourate.name})`;
      sourateSelect.appendChild(option);
    });
    sourateSelect.value = 1;
    chargerSourate(1);
  });

sourateSelect.onchange = () => {
  chargerSourate(sourateSelect.value);
};

lecteurSelect.onchange = () => {
  chargerSourate(sourateSelect.value);
};

function chargerSourate(numero) {
  const lecteur = lecteurSelect.value;
  versetsDiv.innerHTML = "<p>Chargement...</p>";
  Promise.all([
    fetch(`https://api.alquran.cloud/v1/surah/${numero}/${lecteur}`).then(r => r.json()),
    fetch(`https://api.alquran.cloud/v1/surah/${numero}/fr.hamidullah`).then(r => r.json()),
    fetch(`https://api.alquran.cloud/v1/surah/${numero}/en.transliteration`).then(r => r.json())
  ])
    .then(([arabeData, tradData, phonData]) => {
      const arabes = arabeData.data.ayahs;
      const traductions = tradData.data.ayahs;
      const phonetiques = phonData.data.ayahs;
      versetsDiv.innerHTML = "";
      arabes.forEach((aya, index) => {
        const div = document.createElement("div");
        div.className = "verset";
        const phon = phonetiques[index]?.text || "Phonétique indisponible";
        const trad = traductions[index]?.text || "Traduction indisponible";
        const audio = aya.audio;
        div.innerHTML = `
          <div class="arabe">${aya.text}</div>
          <div class="phonetique">${phon}</div>
          <div class="traduction">${trad}</div>
          <audio controls src="${audio}"></audio>
        `;
        versetsDiv.appendChild(div);
      });
    })
    .catch(err => {
      console.error("Erreur :", err);
      versetsDiv.innerHTML = "<p>Erreur de chargement. Réessaye plus tard.</p>";
    });
}
