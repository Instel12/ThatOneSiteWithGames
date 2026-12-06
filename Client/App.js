document.getElementsByClassName("Content")[0].innerHTML = "<div class='InfoUI'><h1 style='color:yellow;'>[ Error! ]</h1>Your client is too outdated!<br>You can permenatly update it by downloading it here: https://github.com/Instel12/ThatOneSiteWithGames<br>Or, you can launch the latest version here.<p></p><button onclick='tempUpdate()'>Launch</button>";

async function tempUpdate() {
    const res = await fetch("https://raw.githubusercontent.com/Instel12/ThatOneSiteWithGames/refs/heads/main/Singlefile.html");
    const txt = await res.text();

    const newwin = window.open("", "_blank");
    newwin.document.open();
    newwin.document.write(txt);
    newwin.document.close();
}