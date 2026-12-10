const paths = {
  pulse: 'M2 12h5l3-7 4 14 3-7h5',
  grid: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  calendar: 'M3 5h18v16H3z M3 10h18 M8 3v4 M16 3v4 M8 15l2 2 5-4',
  file: 'M6 3h8l4 4v14H6z M14 3v5h4 M9 12h6 M9 16h6',
  drop: 'M12 2C9 7 5 11 5 15a7 7 0 0 0 14 0c0-4-4-8-7-13z M9 15a3 3 0 0 0 3 3',
  pill: 'M5 19a5 5 0 0 1 0-7l7-7a5 5 0 0 1 7 7l-7 7a5 5 0 0 1-7 0z M9 8l7 7',
  shield: 'M12 22s7-3 7-9V5l-7-3-7 3v8c0 6 7 9 7 9z M9 12l2 2 4-4',
  code: 'M8 6l-6 6 6 6 M16 6l6 6-6 6 M14 4l-4 16',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0z M12 11v6 M12 7v.1',
  external: 'M14 3h7v7 M21 3l-9 9 M18 13v7H4V6h7',
  left: 'M20 12H4 M10 6l-6 6 6 6',
  close: 'M6 6l12 12 M18 6L6 18',
  lock: 'M5 11h14v10H5z M8 11V7a4 4 0 1 1 8 0v4 M12 15v2',
};

export function paintIcons(root = document) {
  root.querySelectorAll('[data-icon]:empty').forEach(holder => {
    const canvas = document.createElement('canvas');
    canvas.className = 'icon';
    canvas.width = canvas.height = 72;
    canvas.setAttribute('aria-hidden', 'true');
    const ctx = canvas.getContext('2d');
    ctx.scale(3, 3);
    ctx.strokeStyle = getComputedStyle(holder).color;
    ctx.lineWidth = 1.7;
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.stroke(new Path2D(paths[holder.dataset.icon]));
    holder.append(canvas);
  });
}

export const icon = name => `<span data-icon="${name}" aria-hidden="true"></span>`;
export const panelHeading = (title, lead) => `<header class="panel-heading"><h2>${title}</h2><p>${lead}</p></header>`;
export const stat = (value, label) => `<div class="stat"><b>${value}</b><span>${label}</span></div>`;
export const tag = (value, tone = '') => `<span class="tag ${tone}">${value}</span>`;
export const option = (value, label = value) => `<option value="${value}">${label}</option>`;
export const empty = value => `<p class="empty">${value}</p>`;
export const ltr = value => `<bdi dir="ltr">${value}</bdi>`;

export async function copyText(text, output) {
  try {
    await navigator.clipboard.writeText(text);
    output.textContent = 'تم النسخ.';
  } catch {
    output.textContent = 'تعذّر الوصول إلى الحافظة. يمكنك تحديد النص ونسخه يدوياً.';
  }
}

export function feedback(text, output) {
  output.textContent = text;
}
