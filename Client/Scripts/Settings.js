async function LoadSettings() {
    Content.classList.remove("GridLayout");

    let Temp = `<div class="InfoUI" id="NetworkRoot"><h1 style="color:yellow;">[ Settings ]</h1><h3>Cloak</h3>`;
    Temp += `<select id="larpselect">`;

    for (let i = 0; i < Metadata.Larp.length; i++) {
        Temp += `<option value="${i}">${Metadata.Larp[i].Name}</option>`;
    }

    Temp += `</select>`;
    Temp += `<p></p><button onclick="OpenAboutBlank()">Open in about:blank</button>`;
    Temp += `</div>`;

    Content.innerHTML = Temp;

    document.getElementById("larpselect").addEventListener("change", function() {
        document.querySelector("title").textContent = Metadata.Larp[this.value].Title;
        document.querySelector("link[rel~='icon']").href = Metadata.Larp[this.value].Favicon;

        if (location.hash === "#0") {
            location.hash = "#1";
        }
        else {
            location.hash = "#0";
        }
    });
}

async function OpenAboutBlank() {
    const res = await fetch("https://instel12.github.io/ThatOneSiteWithGames/Singlefile.html");
    const txt = await res.text();

    const newwin = window.open("", "_blank");

    newwin.document.open();
    newwin.document.write(txt);
    newwin.document.close();
}