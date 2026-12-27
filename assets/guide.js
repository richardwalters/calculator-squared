const search = document.getElementById("search");
const status = document.getElementById("search-status");
const toc = document.querySelector(".toc details");

if (matchMedia("(min-width: 60rem)").matches) {
  toc.open = true;
}

toc.addEventListener("click", (event) => {
  if (event.target.closest("a") && !matchMedia("(min-width: 60rem)").matches) {
    toc.open = false;
  }
});

const sections = [...document.querySelectorAll("main section:not([data-nosearch])")];
const intro = document.querySelector("[data-nosearch]");
const escape = (term) => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function filter() {
  const terms = search.value.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = (element) => {
    const text = element.innerHTML.replace(/<[^>]*>/g, " ").toLowerCase();
    return terms.every((term) => new RegExp(`(^|[^\\p{L}])${escape(term)}`, "u").test(text));
  };
  let found = 0;
  intro.hidden = terms.length > 0;

  for (const section of sections) {
    const heading = section.querySelector("h2");
    const headingMatches = matches(heading);
    const visible = matches(section);
    section.hidden = !visible;
    if (visible) {
      found++;
    }

    for (const row of section.querySelectorAll("tbody tr")) {
      row.hidden = false;
    }
    for (const table of section.querySelectorAll("table")) {
      const rows = [...table.querySelectorAll("tbody tr")];
      const prose = [...section.querySelectorAll("p, li, h3")].some(matches);
      if (terms.length && !headingMatches && !prose && rows.some(matches)) {
        rows.forEach((row) => (row.hidden = !matches(row)));
      }
    }
  }

  status.textContent = !terms.length ? "" : found ? `${found} matching ${found === 1 ? "section" : "sections"}` : "Nothing found. Try a shorter word.";
}

search.hidden = false;
search.addEventListener("input", filter);

document.addEventListener("click", (event) => {
  if (search.value && event.target.closest('a[href^="#"]')) {
    search.value = "";
    filter();
  }
});
