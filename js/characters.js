/*
  Character cards: tapping a card flips it between the character and the card their group received.
  Without this script both sides are shown, one under the other (see "Character cards" in css/style.css).
  The side facing away is made inert, so it can't be focused or read out by screen readers.
*/
(function () {
  "use strict";
  const box = document.querySelector(".chars");
  if (!box) return;
  box.classList.add("js");

  box.querySelectorAll(".char").forEach(card => {
    const front = card.querySelector(".front"), back = card.querySelector(".back");
    const frontBtn = front.querySelector(".flip"), backBtn = back.querySelector(".flip");

    function show(flipped, moveFocus) {
      card.classList.toggle("flipped", flipped);
      front.inert = flipped;
      back.inert = !flipped;
      frontBtn.setAttribute("aria-expanded", String(flipped));
      // keep keyboard focus on the side now facing the reader
      if (moveFocus) (flipped ? backBtn : frontBtn).focus({ preventScroll: true });
    }

    card.addEventListener("click", e => {
      const onButton = !!e.target.closest(".flip");
      // let readers select text on the card without flipping it
      if (!onButton && String(window.getSelection ? window.getSelection() : "").length) return;
      show(!card.classList.contains("flipped"), onButton);
    });
    show(false, false);
  });
})();
