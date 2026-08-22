(() => {
    const BASE = "https://plaguegames16.duckdns.org/static/custom-emotes/";
    const SIZE = 72;

    const style = document.createElement("style");

    style.textContent = `
        .pg16-irc-emote {
            width: ${SIZE}px !important;
            height: ${SIZE}px !important;
            max-width: ${SIZE}px !important;
            max-height: ${SIZE}px !important;
            object-fit: contain !important;
            vertical-align: middle !important;
            display: inline-block !important;
        }
    `;

    document.head.appendChild(style);

    function processMessage(msg) {
        if (!msg || msg.dataset.pg16Processed) return;

        const text = msg.textContent || "";

        /* Hide IRC connection garbage */
        if (
            /\bJOIN\s+#/i.test(text) ||
            /^\s*<?i?>?\s*PING\b/i.test(text) ||
            /^\s*<?i?>?\s*PONG\b/i.test(text)
        ) {
            const row =
                msg.closest(".highlight-chat") ||
                msg.closest("[data-mid]") ||
                msg.parentElement;

            if (row) row.remove();

            return;
        }

        const walker = document.createTreeWalker(
            msg,
            NodeFilter.SHOW_TEXT
        );

        const nodes = [];

        while (walker.nextNode()) {
            nodes.push(walker.currentNode);
        }

        nodes.forEach(node => {
            let value = node.nodeValue || "";

            value = value.replace(/<\/?i>/gi, "");

            const regex = /:([A-Za-z0-9_]+):/g;

            if (!regex.test(value)) {
                node.nodeValue = value;
                return;
            }

            regex.lastIndex = 0;

            const fragment = document.createDocumentFragment();

            let last = 0;
            let match;

            while ((match = regex.exec(value))) {

                if (match.index > last) {
                    fragment.appendChild(
                        document.createTextNode(
                            value.slice(last, match.index)
                        )
                    );
                }

                const code = match[0];
                const name = match[1].toLowerCase();

                const img = document.createElement("img");

                img.src = BASE + name + ".gif";
                img.alt = code;
                img.title = code;
                img.className = "pg16-irc-emote";

                img.onerror = function () {
                    this.replaceWith(
                        document.createTextNode(code)
                    );
                };

                fragment.appendChild(img);

                last = regex.lastIndex;
            }

            if (last < value.length) {
                fragment.appendChild(
                    document.createTextNode(
                        value.slice(last)
                    )
                );
            }

            node.replaceWith(fragment);
        });

        msg.dataset.pg16Processed = "1";
    }

    function scan() {
        document
            .querySelectorAll(".hl-message")
            .forEach(processMessage);
    }

    scan();

    new MutationObserver(scan).observe(
        document.body,
        {
            childList: true,
            subtree: true
        }
    );

    console.log("PG16 IRC emotes loaded");
})();
