// it's obvious that this is not fully human code.
// it's not fully skidded but i did get assisted by claude a good amount.
// i plan to go through and rewrite more of it in the future but my skill is not that high yet.

function GetInitial(Name) {
    const First = Array.from(String(Name || "?"))[0];

    return EscapeHTML(First.toUpperCase());
}

function CreatePanel(Title, Count, Body, Alert = false) {
    return `
        <div class="NHPanel ${Alert ? "Alert" : ""}">
            <div class="NHPanelHead">
                <span>${Title}</span>
                ${Count > 0 ? `<span class="NHBadge">${Count}</span>` : ""}
            </div>
            ${Body}
        </div>
    `;
}

function RenderConversation(Conversation) {
    const Last = Conversation.last_message;
    const MyID = NetworkState.Me ? NetworkState.Me.id : null;

    let Preview = "No messages yet";

    if (Last) {
        Preview = (Last.sender === MyID ? "You: " : "") + Last.content;
    }

    return `
        <div class="NHRow Click"
            data-net-action="open-dm"
            data-id="${EscapeHTML(Conversation.id)}"
            data-name="${EscapeHTML(Conversation.username)}">

            <div class="NHText">
                <div class="NHTop">
                    <b class="NHName">${EscapeHTML(Conversation.username)}</b>
                    <span class="NHTime">${Last ? EscapeHTML(FormatMessageTime(Last.timestamp)) : ""}</span>
                </div>
                <p>${EscapeHTML(Preview)}</p>
            </div>
        </div>
    `;
}

function RenderFriend(Friend) {
    return `
        <div class="NHRow">
            <div class="NHText">
                <b class="NHName">${EscapeHTML(Friend.username)}</b>
            </div>

            <div class="NHActions">
                <button
                    data-net-action="open-dm"
                    data-id="${EscapeHTML(Friend.id)}"
                    data-name="${EscapeHTML(Friend.username)}">
                    Message
                </button>
            </div>
        </div>
    `;
}

function RenderIncoming(Friend) {
    return `
        <div class="NHRow">
            <div class="NHText">
                <b class="NHName">${EscapeHTML(Friend.username)}</b>
            </div>

            <div class="NHActions">
                <button data-net-action="accept" data-id="${EscapeHTML(Friend.id)}">Accept</button>
                <button data-net-action="decline" data-id="${EscapeHTML(Friend.id)}">Decline</button>
            </div>
        </div>
    `;
}

function RenderOutgoing(Friend) {
    return `
        <div class="NHRow">
            <div class="NHText">
                <b class="NHName">${EscapeHTML(Friend.username)}</b>
            </div>

            <span class="NHPending">Pending</span>
        </div>
    `;
}

function RenderNetwork() {
    const Collator = (A, B) => A.username.localeCompare(B.username, undefined, { sensitivity: "base" });

    const Friends = [...NetworkState.Friends].sort(Collator);
    const Incoming = NetworkState.Incoming;
    const Outgoing = NetworkState.Outgoing;
    const Conversations = NetworkState.Conversations;

    const Me = NetworkState.Me;

    const MessagesPanel = CreatePanel("Messages", Conversations.length, `<div class="NHBody">${Conversations.length === 0 ? `<div class="NHEmpty">No conversations yet.<br>Pick a friend to say hi.</div>` : Conversations.map(RenderConversation).join("")}</div>`);

    const FriendsPanel = CreatePanel("Friends", Friends.length,
        `
            <div class="NHAdd">
                <input id="NetAddInput" placeholder="Add friend by username..." maxlength="64" autocomplete="off">
                <button data-net-action="add-friend">Add</button>
            </div>

            <div class="NHBody">${Friends.length === 0 ? `<div class="NHEmpty">No friends yet.</div>` : Friends.map(RenderFriend).join("")}</div>
        `
    );

    const IncomingPanel = Incoming.length === 0 ? "" : CreatePanel("Friend requests", Incoming.length, `<div class="NHBody">${Incoming.map(RenderIncoming).join("")}</div>`, true);
    const OutgoingPanel = Outgoing.length === 0 ? "" : CreatePanel("Sent requests", Outgoing.length, `<div class="NHBody">${Outgoing.map(RenderOutgoing).join("")}</div>`);

    Content.innerHTML = `
        <div class="NHWrap" id="NetworkRoot">
                <center><h1 style="color: yellow">[ TOSWG Network ]</h1></center>

            <div class="NHGrid">
                <div class="NHCol">
                    ${MessagesPanel}
                </div>

                <div class="NHCol">
                    ${IncomingPanel}
                    ${FriendsPanel}
                    ${OutgoingPanel}
                </div>
            </div>
        </div>
    `;
}
