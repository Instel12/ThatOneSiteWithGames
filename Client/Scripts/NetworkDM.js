// it's obvious that this is not fully human code.
// it's not fully skidded but i did get assisted by claude a good amount.
// i plan to go through and rewrite more of it in the future but my skill is not that high yet.

const DM_GROUP_GAP_MS = 5 * 60 * 1000;

function DMInitial(Name) {
    return EscapeHTML(Array.from(String(Name || "?"))[0].toUpperCase());
}

function DMClock(Date_) {
    return Date_.toLocaleTimeString([], {hour: "2-digit", minute: "2-digit"});
}


function RenderDMMessages(Messages) {
    const MyID = NetworkState.Me ? NetworkState.Me.id : null;
    const MyName = (NetworkState.Me && NetworkState.Me.username) || "You";
    const TheirName = NetworkState.ActiveDM.username;

    let Html = "";

    let PreviousSender = null;
    let PreviousStamp = 0;

    for (const Message of Messages) {
        const Time = new Date(Message.timestamp);
        const Stamp = Time.getTime();

        const IsMine = Message.sender === MyID;
        const Name = IsMine ? MyName : TheirName;

        const StartsGroup = Message.sender !== PreviousSender || Stamp - PreviousStamp > DM_GROUP_GAP_MS;

        let StartClass = StartsGroup ? "Start" : "";

        if (Message.content.startsWith("!refergame ")) {
            const id = parseInt(Message.content.slice(11).trim(), 10);

            if (!isNaN(id) && id >= 0 && id < Metadata.Games.length) {
                const Game = Metadata.Games[id];
                StartClass = "Start"

                Html += `
                    <div class="DMMsg ${StartClass} ${IsMine ? "Mine" : ""}">
                        <div class="DMGameNotice">
                            ${IsMine ? `You referred ${TheirName} to a game!` : `${TheirName} has referred you to a game!`}
                        </div>

                        <div onclick="LoadGame('${Game.Base}', '${Game.Index}')" class="DMBody">
                            <div class="DMGame">
                                <img src="${GameRoot + Game.Icon}" style="max-width: 200px;">
                                <div class="DMText">${EscapeHTML(Game.Title)}</div>
                            </div>
                        </div>
                    </div>
                `;
            } else {
                Html += `
                    <div class="DMMsg ${StartClass} ${IsMine ? "Mine" : ""}">
                        <div class="DMBody">
                            <div class="DMText">${EscapeHTML(Message.content)}</div>
                        </div>
                    </div>
                `;
            }
        } else {
            Html += `
                <div class="DMMsg ${StartClass} ${IsMine ? "Mine" : ""}">
                    ${StartsGroup ? `
                        <div class="DMBody">
                            <div class="DMMeta">
                                <span class="DMName">${EscapeHTML(Name)}</span>
                                <span class="DMTime">${EscapeHTML(DMClock(Time))}</span>
                            </div>
                            <div class="DMText">${EscapeHTML(Message.content)}</div>
                        </div>
                    ` : `
                        <div class="DMBody">
                            <div class="DMText">${EscapeHTML(Message.content)}</div>
                        </div>
                    `}
                </div>
            `;
        }

        PreviousSender = Message.sender;
        PreviousStamp = Stamp;
    }

    return Html;
}


async function LoadDMUI() {
    if (!NetworkState.ActiveDM) return;

    InstallNetworkEvents();
    StopDMPolling();

    NetworkState.LastSignature = "";
    NetworkState.Refreshing = false;

    Content.classList.remove("GridLayout");

    Content.innerHTML = `
        <div id="DMPage" class="DMPage">
            <div class="DMHeader"><center>[ ${EscapeHTML(NetworkState.ActiveDM.username)} ]</center></div>

            <div id="DMMessages" class="DMMessages">
                Loading messages...
            </div>

            <p id="NetStatus" class="NetStatus"></p>

            <div class="DMComposer">
                <input id="DMInput" placeholder="Message ${EscapeHTML(NetworkState.ActiveDM.username)}"
                    maxlength="2000" autocomplete="off">
                <button id="DMSend" data-net-action="send-dm">Send</button>
            </div>
        </div>
    `;

    window.scrollTo(0, 0);
    FitDMPage();

    await RefreshDM();

    if (NetworkState.ActiveDM) StartDMPolling();
}

async function RefreshDM() {
    const Target = NetworkState.ActiveDM;

    if (!Target || NetworkState.Refreshing) return;

    NetworkState.Refreshing = true;

    try {
        const Messages = await LoadDM(Target.id);

        if (!NetworkState.ActiveDM || NetworkState.ActiveDM.id !== Target.id) return;

        const Container = document.getElementById("DMMessages");

        if (!Container) {
            StopDMPolling();
            return;
        }

        const Last = Messages[Messages.length - 1];
        const Signature = Messages.length + "|" + (Last ? Last.timestamp + "|" + Last.content : "");

        if (Signature === NetworkState.LastSignature) return;

        const FirstRender = NetworkState.LastSignature === "";
        NetworkState.LastSignature = Signature;

        const WasAtBottom =
            Container.scrollHeight - Container.scrollTop - Container.clientHeight < 50;

        if (Messages.length === 0) {
            Container.innerHTML = `<p class="DMEmpty">This is the start of your chat with ${EscapeHTML(Target.username)}. Say hello!</p>`;
            return;
        }

        Container.innerHTML = RenderDMMessages(Messages);

        if (FirstRender || WasAtBottom) {
            Container.scrollTop = Container.scrollHeight;
        }

    } catch (Err) {
        console.error(Err);

    } finally {
        NetworkState.Refreshing = false;
    }
}
