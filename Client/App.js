const PageContent = document.documentElement.innerHTML;

const Content = document.getElementsByClassName("Content")[0];
const Title = document.getElementById("Title");
const Options = document.getElementsByClassName("Options")[0];

let TempContent = "";
let Tags = [];
let Metadata = [];
let Agreed = false;

let ClickerEasteregg = 0;

const TabMode = true; // I prolly wont release this but you can use it on your link if you want.

if (!localStorage.getItem("TOSWG Ticket")) {
    localStorage.setItem("TOSWG Ticket", crypto.randomUUID());
}
let Ticket = localStorage.getItem("TOSWG Ticket");
let Token = ""; // every chest i see, i've got to open
let Visitors = -1;

let BackendURL = "";

const VeryMeaningfulMessages = [
    "hi",
    "ngl ima take a nap lmk",
    "who do you think you are, i am",
    "oh how i hate shockwaves 🤓",
    "ngl, ur pretty cool",
    "999",
    "um, im trapped in my head too much",
    "please speed i need this",
    "im top admin in the furry roleplay discord (I'm joking)",
    "i guess bro",
    "what is a \"bool\"",
    "ima say a really some really bad words: heck, stupid, darn, dang, idiot, shoot. i bet you didnt know i knew those words",
    "stay sober",
    "the following are unfunny to joke about:\n9/11\nWorld War II\nCancer\nDisabilities",
    "funkey ehh",
    "yuh",
    "dang son, where'd you find this?",
    "ai will replace all of this",
    "woahhcrackers is a w"
];

async function Initialize() {
    window.addEventListener("scroll", () => {
        document.getElementById("Background").style.backgroundPosition = `0px ${-window.scrollY * 0.3}px`;
    });

    Options.innerHTML = "";

    const response = await fetch(MetadataPath);
    Metadata = await response.json();

    for (var i = 0; Metadata["Games"].length > i; i++) {
        for (var tag = 0; tag < Metadata["Games"][i]["Tags"].length; tag++) {
            if (!Tags.includes(Metadata["Games"][i]["Tags"][tag])) Tags.push(Metadata["Games"][i]["Tags"][tag]);
        }
    }
    
    Title.innerText = "[ TOSWG ]";

    LoadWarning();

    try{
        const ServerRes = await fetch("https://raw.githubusercontent.com/Instel12/CurrentServer/refs/heads/main/url");
        const ServerURL = await ServerRes.text();
        BackendURL = ServerURL.trim() + "/TOSWG";
        console.log(BackendURL);
    }
    catch { }

    RenewVisitation();
    setInterval(RenewVisitation, 20000);

    console.log(Metadata["Games"].length + " games loaded");
    console.log(VeryMeaningfulMessages[Math.floor(Math.random() * VeryMeaningfulMessages.length)]);
}

function LoadWarning() { // ignore that this is kinda cursed looking
    Content.innerHTML = `
        <div class="InfoUI">
            <h1 style="color:yellow;">[ Warning! ]</h1>
            NOTHING that happens related to this service is on me.
            <br>
            Also, please obey rules, however, I can't really stop you.
            <p></p>
            <button onclick="Agreed = true; LoadPoll(false);">Agree</button>
            <button onclick="LoadDisagree();">Disagree</button>
            <!-- <br><button onclick="LoadNickEh30(); Agreed = true;">Accept (With Nick Eh 30 Intro)</button> -->
            <!-- <br><button onclick="LoadHome(true); Agreed = true;">Accept (With Debugging)</button> -->
        </div>
    `;
}

function LoadNickEh30() {
    Content.innerHTML = `
        <video src="nickeh30.mp4" autoplay style="width: 100%; height: 100%;"></video>
    `;

    const video = Content.querySelector("video");
    video.onended = () => {
        LoadHome();
    };
}

function LoadDisagree() {
    Content.innerHTML = `
        <div class="InfoUI">
            <h1 style="color:yellow;">[ Gochu ]</h1>
            <p>If you change your mind later, you can come back and agree.</p>
        </div>
    `;
}


async function LoadPoll() {
    alert("so, i am so like sad rn or smth like that. i corrupted my server meaning i will have to rebuild EVERYTHING.\n\nWhat this means for you is that it will need to wait longer for TOSWG Network and the user counter will not load.\n\nSorry and IDK what else to say.\n\nI hope I will be done by 12/7/2026");

    try{
        const Res = await fetch(BackendURL + "/Poll");
        const Poll = await Res.json();

        if (Poll["Question"] == localStorage.getItem("TOSWGLastPoll")){
            LoadHome(false);
            return;
        }
        else{
            localStorage.setItem("TOSWGLastPoll", Poll["Question"])
        }

        Content.innerHTML = `
            <div class="InfoUI">
                <h1 style="color:yellow;">[ Poll ]</h1>
                You have not voted for the newest poll yet!
                <br>
                ${Poll["Question"]}
                <p></p>
                <button id="PollAnswer0">${Poll["Answers"][0]}</button>
                <button id="PollAnswer1">${Poll["Answers"][1]}</button>
                <br><button id="PollSkip">Don't Vote</button>
            </div>
        `;
    }
    catch{
        alert("Failed to successfully contact TOSWG\nPlease check try again later.")
        LoadHome(false);
        return;
    }

    async function SubmitVote(Answer) {
        const VoteRes = await fetch(BackendURL + "/Vote", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                Answer: Answer
            })
        });

        const Result = await VoteRes.json();

        if (!VoteRes.ok) {
            alert("failed to submit, all well");
            return;
        }

        Content.innerHTML = `
            <div class="InfoUI">
                <h1 style="color:yellow;">[ Poll ]</h1>
                Thanks for voting!
                <p>${Poll["Question"]}</p>
                <p>${Poll["Answers"][0]}: ${Result.Votes[0]}</p>
                <p>${Poll["Answers"][1]}: ${Result.Votes[1]}</p>
                <button onclick="LoadHome(false); Agreed = true;">Continue</button>
            </div>
        `;
    }

    document.getElementById("PollAnswer0").onclick = () => SubmitVote(0);
    document.getElementById("PollAnswer1").onclick = () => SubmitVote(1);
    document.getElementById("PollSkip").onclick = () => {
        LoadHome(false); 
        Agreed = true;
    };
}

let DebugButton;
let DebugPanel;
let DebugShowing = false;

let AlreadyPreloaded = false;
async function LoadHome(Debugging) {
    if (!Agreed) return;

    if (!DebugButton && Debugging) {
        DebugButton = document.createElement("button");
        DebugButton.id = "DebugButton";
        DebugButton.onclick = () => {
            DebugShowing = !DebugShowing;
            DebugPanel.style.display = DebugShowing ? "block" : "none";
        };
        document.body.append(DebugButton);

        DebugPanel = document.createElement("div");
        DebugPanel.id = "DebugPanel";
        document.body.append(DebugPanel);
    }

    if (AlreadyPreloaded) {
        DisplayHome();
        AlreadyPreloaded = true;
        return;
    }

    const message = VeryMeaningfulMessages[Math.floor(Math.random() * VeryMeaningfulMessages.length)];

    Content.innerHTML = `
        <div class="InfoUI" id="PreloadScreen">
            <h1 style="color:yellow;">[ Preloading ]</h1>
            <p id="PreloadStatus">Preparing icons...</p>
            <progress id="PreloadProgress" value="0" max="100"></progress>
            <button onclick="DisplayHome();" style="margin-top: 25px;">Skip</button>
        </div>
    `;

    const games = Metadata["Games"].filter(game => !game.Unlisted);
    const total = games.length;
    let loaded = 0;

    const status = document.getElementById("PreloadStatus");
    const progress = document.getElementById("PreloadProgress");

    await Promise.all(games.map(game => {
        return new Promise(resolve => {
            const img = new Image();

            img.onload = () => {
                loaded++;
                progress.value = (loaded / total) * 100;
                status.textContent = `${message} [ ${loaded}/${total} ]`;
                resolve();
            };

            img.onerror = () => {
                loaded++;
                progress.value = (loaded / total) * 100;
                status.textContent = `${message} [ ${loaded}/${total} ] (failed)`;
                resolve();
            };

            img.src = GameRoot + game.Icon;
        });
    }));

    // this makes it feel more official
    // oh and if you have faster speeds than for what this loading screen is designed for, you can actually read the message
    await new Promise(resolve => setTimeout(resolve, 1500));

    DisplayHome();
    // InjectConeAccounts();
}

function DisplayHome() {
    if (!Agreed) return;

    AlreadyPreloaded = true;
    ClickerEasteregg++;
    if (ClickerEasteregg > 24)
    {
        Title.innerText = `[ TOSWG ] [ ${ClickerEasteregg-25} ]`;
        if (ClickerEasteregg == 25) alert("Do you want a clicker?");
    }

    Content.textContent = "hey, man"
    TempContent = "";
    for (var i = 0; Metadata["Games"].length > i; i++) {
        if (!Metadata["Games"][i].Unlisted) AddGameTemp(Metadata["Games"][i].Base, Metadata["Games"][i].Index, Metadata["Games"][i].Title, Metadata["Games"][i].Icon)
    }

    Content.classList.add("GridLayout");
    var TempOptions = `[ ${Visitors} User${Visitors == 1 || Visitors == -1 ? "" : "s"} Online ]`;
    // TempOptions += `<a onclick="LoadNetwork();">[ TOSWG Network ]</a>`;
    if (typeof TemporaryLink !== "undefined") if (TemporaryLink) TempOptions += `<a onclick='alert("Temporary links may shut down without notice!")'>[ Temporary Link ]</a>`;
    Options.innerHTML = TempOptions;


    Content.innerHTML = TempContent;
}

async function LoadGame(ContentBase, IndexName) {
    if (!Agreed) return;

    const response = await fetch(GameRoot + ContentBase + "/" + IndexName);
    const text = await response.text();

    let finalText = text;
 
    if (!text.toLowerCase().includes("<base")) {
        const BaseContent = `<base href="${GameRoot + ContentBase}/"><script>const CurrentBackend = "${BackendURL}";</script>`;

        if (text.toLowerCase().includes("<head>")) {
            finalText = text.replace(/<head>/i, `<head>${BaseContent}`);
        } else {
            finalText = BaseContent + text;
        }
    }

    if (ClickerEasteregg < 25) ClickerEasteregg = 0;

    Options.innerHTML = "<a onclick='document.getElementById(\"RealIframe\").requestFullscreen();'>[ Fullscreen ]</a>";
    Content.innerHTML = `<iframe id="RealIframe" srcdoc="${finalText.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}"></iframe>`;
}

function AddGameTemp(ContentBase, IndexName, Title, Icon){
    TempContent += `
<div onclick="LoadGame('${ContentBase}', '${IndexName}')" class="game">
    <img src="${GameRoot + Icon}">
    <div>${Title}</div>
</div>`;
}

function CloakSite() { // ill use this later
    const NewTab = window.open("about:blank", "_blank");
    
    NewTab.document.open();
    NewTab.document.write(PageContent);
    NewTab.document.close();
}

async function RenewVisitation() {
    const response = await fetch(BackendURL + "/Visit", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            Session: Ticket
        })
    });

    const data = await response.json();
    Visitors = data.online;
}

function download(filename, text) { // credits to @johnpyp on stack overflow
    var element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(text));
    element.setAttribute('download', filename);

    element.style.display = 'none';
    document.body.appendChild(element);

    element.click();

    document.body.removeChild(element);
}

function DumpStorage() {
    const data = {};

    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        data[key] = localStorage.getItem(key);
    }

    const json = JSON.stringify(data, null, 2);
    download("TOSWG Backup.json", json);
}

window.onload = ()=> Initialize();

// this is pretty bad, ill be remaking it, cone accounts isnt even fully done being made yet
async function InjectConeAccounts() {
    try {
        const Res = await fetch(BackendURL.replace("TOSWG", "ConeAccountsSDK.js"));
        const Text = await Res.text();

        eval(Text);

        window.ConeAccounts.PromptLogin((token) => {
            Token = token;
            LoadNetwork();
        }, () =>{
            LoadHome(false);
        });
    }
    catch (Error) {
        console.error("ConeAccounts Injection Error:", Error);
    }
}