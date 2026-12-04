const links = [...document.querySelectorAll(".chart-link")];
const container = document.getElementById("chart");
const touchSelection = window.matchMedia("(max-width: 640px) and (hover: none)");

if (!container) {
  throw new Error("No se encontró el diagrama principal.");
}

const circleLinks = [...container.querySelectorAll(".circle-link")];
const labelsByTarget = new Map(
  links.map((label) => [label.id.replace(/-link$/, ""), label]),
);
const circleLinksByTarget = new Map(
  circleLinks.map((link) => [link.querySelector("circle")?.id ?? "", link]),
);

function selectCircle(selectedLink) {
  container.classList.toggle("has-selection", Boolean(selectedLink));

  circleLinks.forEach((link) => {
    const selected = link === selectedLink;
    const circle = link.querySelector("circle");
    link.classList.toggle("is-selected", selected);
    labelsByTarget.get(circle?.id)?.classList.toggle("is-selected", selected);
  });
}

circleLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    if (!touchSelection.matches || event.detail === 0 || link.classList.contains("is-selected")) return;
    event.preventDefault();
    selectCircle(link);
  });
});

links.forEach((label) => {
  const circleLink = circleLinksByTarget.get(label.id.replace(/-link$/, ""));
  if (!circleLink) return;

  label.addEventListener("click", (event) => {
    if (!touchSelection.matches || event.detail === 0) return;
    event.stopPropagation();
    if (circleLink.classList.contains("is-selected")) return;
    event.preventDefault();
    selectCircle(circleLink);
  });
});

container.addEventListener("click", (event) => {
  if (
    touchSelection.matches &&
    event.target instanceof Element &&
    !event.target.closest(".circle-link")
  ) {
    selectCircle(null);
  }
});

function animate() {
    requestAnimationFrame(animate);
    updatePositionLinks();
}

function updatePositionLinks() {
    const containerRect = container.getBoundingClientRect();
    for (let i = 0; i < links.length; i++) {
        let link = links[i];
        let id = link.getAttribute('id').replace('-link', '');
        updatePositionLink(link, id, containerRect);
    }
}

function updatePositionLink(link, id, containerRect) {
    let circle = document.getElementById(id);
    let rect = circle.getBoundingClientRect();
    let left = rect.left - containerRect.left;
    let top = rect.top - containerRect.top;
    if (touchSelection.matches && link.classList.contains("is-selected")) {
        const labelRect = link.getBoundingClientRect();
        left = rect.left + rect.width / 2 - containerRect.left;
        const halfHeight = labelRect.height / 2;
        top = rect.top + rect.height / 2 - containerRect.top;
        left = Math.max(labelRect.width / 2 + 8, Math.min(containerRect.width - labelRect.width / 2 - 8, left));
        top = Math.max(halfHeight + 8, Math.min(containerRect.height - halfHeight - 8, top));
    }
    link.style.left =  Math.round(left) + 'px';
    link.style.top =  Math.round(top) + 'px';
}

animate();