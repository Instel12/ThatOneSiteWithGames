// it's obvious that this is not fully human code.
// it's not fully skidded but i did get assisted by claude a good amount.
// i plan to go through and rewrite more of it in the future but my skill is not that high yet.

const NetworkState = {
    Token: "",
    Me: null,
    Friends: [],
    Incoming: [],
    Outgoing: [],
    Conversations: [],

    ActiveDM: null,
    PollTimer: null,
    Refreshing: false,
    LastSignature: "",

    LoggingIn: false
};

let NetworkEventsInstalled = false;
let HasBroSeenItYet = false;

function ShowWarning() {
    if (!HasBroSeenItYet) {
        Content.classList.remove("g")
    }
}

function EscapeHTML(Text) {
    return String(Text ?? "").replace(/[&<>"']/g, Character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[Character]);
}

function GetRootURL() {
    return BackendURL.replace(/\/TOSWG$/, "");
}

async function NetRequest(Path, Method = "GET", Body = null, BaseURL = BackendURL) {
    const Options = {
        method: Method,
        headers: {
            "Authorization": `Bearer ${NetworkState.Token}`
        }
    };

    if (Body !== null) {
        Options.headers["Content-Type"] = "application/json";
        Options.body = JSON.stringify(Body);
    }

    const Res = await fetch(BaseURL + Path, Options);

    let Json = null;
    try {
        Json = await Res.json();
    } catch { }

    if (!Res.ok) {
        if (Res.status === 401) {
            NetworkState.Token = "";
            NetworkState.Me = null;
        }

        throw new Error((Json && Json.message) || `Request failed (${Res.status})`);
    }

    return Json ?? {};
}

function FormatMessageTime(Timestamp) {
    const Date_ = new Date(Timestamp);
    const Now = new Date();

    const Time = Date_.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
    });

    if (Date_.toDateString() === Now.toDateString()) {
        return Time;
    }

    return Date_.toLocaleDateString([], {
        month: "short",
        day: "numeric"
    }) + " " + Time;
}

function SetNetworkStatus(Text, IsError = false) {
    const Status = document.getElementById("NetStatus");

    if (!Status) return;

    Status.textContent = Text;
    Status.classList.toggle("Error", IsError);
}

function ShowNetworkMessage(Text, WithRetry = false) {
    Content.classList.remove("GridLayout");

    Content.innerHTML = `
        <div class="InfoUI" id="NetworkRoot">
            <h1 style="color:yellow;">[ TOSWG Network ]</h1>
            <p>${EscapeHTML(Text)}</p>
            ${WithRetry ? `<button data-net-action="retry">Retry</button>` : ""}
        </div>
    `;
}

async function LoadNetwork(Notice = "", Silent = false) {
    if (NetworkState.Token === "") {
        await PromptNetworkLogin();
        return;
    }

    StopDMPolling();
    NetworkState.ActiveDM = null;

    Content.classList.remove("GridLayout");

    if (!Silent) {
        Content.innerHTML = `
            <div class="InfoUI" id="NetworkRoot">
                <h1 style="color:yellow;">[ TOSWG Network ]</h1>
                ${VeryMeaningfulMessages[Math.floor(Math.random() * VeryMeaningfulMessages.length)]}
                <p></p>
                Loading network...
            </div>
        `;
    }

    try {
        const [FriendsData, IncomingData, OutgoingData, Conversations] =
            await Promise.all([
                NetRequest("/Friends/List"),
                NetRequest("/Friends/Incoming"),
                NetRequest("/Friends/Outgoing"),
                LoadConversations(),
                LoadAccountData()
            ]);

        if (!Content.querySelector("#NetworkRoot")) return;

        NetworkState.Friends = FriendsData.friends || [];
        NetworkState.Incoming = IncomingData.requests || [];
        NetworkState.Outgoing = OutgoingData.requests || [];
        NetworkState.Conversations = Conversations || [];

        RenderNetwork(Notice);

    } catch (Err) {
        console.error("Network Error:", Err);

        if (!Content.querySelector("#NetworkRoot")) return;

        ShowNetworkMessage(Err.message, true);
    }
}

async function AddFriend() {
    const Input = document.getElementById("NetAddInput");

    if (!Input) return;

    const Username = Input.value.trim();

    if (Username === "") return;

    Input.disabled = true;
    SetNetworkStatus("Sending request...");

    try {
        const FindData = await NetRequest(
            "/Friends/Find?username=" + encodeURIComponent(Username)
        );

        const SendData = await NetRequest(
            "/Friends/Send",
            "POST",
            { id: FindData.id }
        );

        await LoadNetwork(SendData.message || "Friend request sent.", true);

    } catch (Err) {
        Input.disabled = false;
        SetNetworkStatus(Err.message, true);
    }
}

async function FriendAction(Action, AccountID) {
    SetNetworkStatus("Working...");

    try {
        const Data = await NetRequest(
            "/Friends/" + Action,
            "POST",
            { id: AccountID }
        );

        await LoadNetwork(Data.message || "", true);

    } catch (Err) {
        SetNetworkStatus(Err.message, true);
    }
}

async function LoadAccountData() {
    if (NetworkState.Me) return NetworkState.Me;

    NetworkState.Me = await NetRequest(
        "/ConeAccounts/AccountData",
        "GET",
        null,
        GetRootURL()
    );

    return NetworkState.Me;
}

async function LoadConeAccountsSDK() {
    if (window.ConeAccounts) return;

    await new Promise((Resolve, Reject) => {
        const Script = document.createElement("script");

        Script.src = GetRootURL() + "/ConeAccountsSDK.js";
        Script.onload = Resolve;
        Script.onerror = () => Reject(new Error("Could not load the ConeAccounts SDK."));

        document.head.appendChild(Script);
    });

    if (!window.ConeAccounts) {
        throw new Error("ConeAccounts SDK failed to initialize.");
    }
}

async function PromptNetworkLogin() {
    if (NetworkState.LoggingIn) return;

    NetworkState.LoggingIn = true;

    try {
        await LoadConeAccountsSDK();

        window.ConeAccounts.PromptLogin(
            async (Token) => {
                NetworkState.Token = Token;
                NetworkState.Me = null;
                NetworkState.LoggingIn = false;

                await LoadNetwork();
            },

            () => {
                NetworkState.LoggingIn = false;
                LoadHome(false);
            }
        );

    } catch (Err) {
        NetworkState.LoggingIn = false;

        console.error("ConeAccounts Error:", Err);
        ShowNetworkMessage(Err.message, true);
    }
}

function SendDM(AccountID, Message) {
    return NetRequest("/DM/Send", "POST", {
        id: AccountID,
        content: Message
    });
}

async function LoadDM(AccountID) {
    const Json = await NetRequest("/DM/History?id=" + encodeURIComponent(AccountID));

    return Json.messages || [];
}

async function LoadConversations() {
    const Json = await NetRequest("/DM/List");

    return Json.conversations || [];
}

function OpenDM(AccountID, Username) {
    NetworkState.ActiveDM = {
        id: AccountID,
        username: Username
    };

    LoadDMUI();
}

function StopDMPolling() {
    if (NetworkState.PollTimer) {
        clearInterval(NetworkState.PollTimer);
        NetworkState.PollTimer = null;
    }
}

function StartDMPolling() {
    StopDMPolling();

    NetworkState.PollTimer = setInterval(() => {
        if (!document.hidden) RefreshDM();
    }, 3000);
}

async function SendCurrentDM() {
    const Target = NetworkState.ActiveDM;

    if (!Target) return;

    const Input = document.getElementById("DMInput");
    const SendButton = document.getElementById("DMSend");

    if (!Input || !SendButton) return;

    const Message = Input.value.trim();

    if (!Message) return;

    SendButton.disabled = true;
    SetNetworkStatus("");

    try {
        await SendDM(Target.id, Message);
        Input.value = "";
        NetworkState.LastSignature = "";
        await RefreshDM();

    } catch (Err) {
        SetNetworkStatus(Err.message, true);

    } finally {
        SendButton.disabled = false;
        Input.focus();
    }
}

function InstallNetworkEvents() {
    if (NetworkEventsInstalled) return;
    NetworkEventsInstalled = true;

    Content.addEventListener("click", Ev => {
        const Element = Ev.target.closest("[data-net-action]");

        if (!Element) return;

        const Action = Element.dataset.netAction;
        const ID = Element.dataset.id;
        const Name = Element.dataset.name;

        switch (Action) {
            case "open-dm": OpenDM(ID, Name); break;
            case "accept": FriendAction("Accept", ID); break;
            case "decline": FriendAction("Decline", ID); break;
            case "add-friend": AddFriend(); break;
            case "send-dm": SendCurrentDM(); break;
            case "back":
            case "retry": LoadNetwork(); break;
        }
    });

    Content.addEventListener("keydown", Ev => {
        if (Ev.key !== "Enter" || Ev.isComposing) return;

        if (Ev.target.id === "DMInput") {
            SendCurrentDM();
        } else if (Ev.target.id === "NetAddInput") {
            AddFriend();
        }
    });
}

function FitDMPage() {
    const Page = document.getElementById("DMPage");

    if (!Page) return;

    const Top = Page.getBoundingClientRect().top + window.scrollY;
    const Bottom = parseFloat(getComputedStyle(Content).paddingBottom) || 0;

    Page.style.height = Math.max(window.innerHeight - Top - Bottom, 200) + "px";
}

window.addEventListener("resize", FitDMPage);
window.addEventListener("load", InstallNetworkEvents);