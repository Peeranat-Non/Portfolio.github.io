import { Component } from "../core/Component.js";

/** Small data-driven sections. Each class fills one part of the page. */
export class ActivitySection extends Component {
  constructor(items) {
    super("#activities");
    this.items = items;
    this.page = 1;
    this.pageSize = 9;
    this.pagination = document.querySelector("#activityPagination");
  }
  render() {
    const start = (this.page - 1) * this.pageSize;
    const pageItems = this.items.slice(start, start + this.pageSize);
    this.root.innerHTML = pageItems.map(a => {
      const empty = a.placeholder === true;
      const image = a.img || a.thumb
        ? `<img class="activity-card__image" src="${Component.esc(a.thumb || a.img)}" alt="" loading="lazy" decoding="async">`
        : `<div class="activity-card__image activity-card__image--empty" aria-hidden="true"></div>`;
      return `
        <li class="activity-card reveal${empty ? " activity-card--empty" : ""}"${empty ? ' aria-label="ช่องเพิ่มกิจกรรม"' : ""}>
          ${image}
          <div class="activity-card__body"><h3>${Component.esc(a.title)}</h3><p>${Component.esc(a.text)}</p></div>
        </li>`;
    }).join("");

    const pageCount = Math.ceil(this.items.length / this.pageSize);
    if (this.pagination) {
      this.pagination.innerHTML = Array.from({ length: pageCount }, (_, index) => {
        const page = index + 1;
        return `<button type="button" class="activity-page${page === this.page ? " is-active" : ""}" data-page="${page}"${page === this.page ? ' aria-current="page"' : ""}>${page}</button>`;
      }).join("");
      this.pagination.onclick = event => {
        const button = event.target.closest("button[data-page]");
        if (!button) return;
        this.page = Number(button.dataset.page);
        this.render();
        document.dispatchEvent(new Event("rendered"));
      };
    }
  }
}

export class EducationSection extends Component {
  constructor(items) { super("#education-list"); this.items = items; }
  render() {
    this.root.innerHTML = this.items.map(e => {
      const [text, internship] = e.text.includes("ฝึกงาน")
        ? e.text.split(/(?=ฝึกงาน)/)
        : [e.text, ""];
      const courses = e.courses?.length
        ? `<br><strong>Relevant Courses:</strong> ${e.courses.map(course => Component.esc(course)).join(", ")}`
        : "";
      const currentCourses = e.currentCourses?.length
        ? `<br><strong>Current Courses:</strong> ${e.currentCourses.map(course => Component.esc(course)).join(", ")}`
        : "";
      const educationText = e.courses?.length
        ? `<strong class="timeline__highlight">${Component.esc(text)}</strong>`
        : Component.esc(text);
      return `
      <li class="reveal"><span class="label">${Component.esc(e.years)}</span>
        <h3>${Component.esc(e.school)}</h3><p>${educationText}${internship ? `<span class="timeline__internship">${Component.esc(internship)}</span>` : ""}${courses}${currentCourses}</p></li>`;
    }).join("");
  }
}

export class CertificateSection extends Component {
  constructor(items) { super("#certs"); this.items = items; }
  render() {
    if (!this.items.length) { document.querySelector("#certificates")?.remove(); return; } // no certificates -> hide section
    this.root.innerHTML = this.items.map(c => `
      <a class="cert reveal" href="${Component.esc(c.img)}" data-title="${Component.esc(c.title)}">
        <div class="cert__img"><img src="${Component.esc(c.thumb || c.img)}" alt="" loading="lazy" decoding="async"></div>
        <h3>${Component.esc(c.title)}</h3></a>`).join("");
    this.root.addEventListener("click", e => {
      const a = e.target.closest(".cert"); if (!a) return;
      e.preventDefault(); this.#open(a.getAttribute("href"), a.dataset.title);
    });
  }
  /** Simple lightbox overlay (closes on click or Esc). */
  #open(src, title) {
    const box = document.createElement("div");
    box.className = "lightbox";
    box.innerHTML = `<img src="${src}" alt=""><p class="label">${Component.esc(title)} · คลิกเพื่อปิด</p>`;
    const close = () => { box.remove(); removeEventListener("keydown", onKey); };
    const onKey = e => e.key === "Escape" && close();
    box.onclick = close; addEventListener("keydown", onKey);
    document.body.append(box);
  }
}

export class ContactSection extends Component {
  constructor(profile) { super("#mail"); this.p = profile; }
  render() {
    this.root.textContent = this.p.email; this.root.href = `mailto:${this.p.email}`;
    document.querySelector("#phone").textContent = this.p.phone;
    document.querySelector("#addr").textContent = this.p.address;
    document.querySelector("#socials").innerHTML = this.p.socials.map(s => Component.button(s.label, s.url, { small: true, ghost: true })).join("");
  }
}
