// UI COMPONENT LAYER - FORM PRIMITIVES
// Field/row/option factories matching the admin bulk-create sheet patterns in index.html.
// The static sheet shell stays in index.html; these factories own the JS-generated parts.

// Labeled field wrapper: <label class="block"><span>label</span> + control markup.
// Control markup is provided by the caller (select/input/etc. keep their own ids).
function FormField(label, controlHtml){
  const esc = window.ORDO_UI_COMPONENTS.escapeHtml;
  return '<label class="block"><span class="text-[12px] font-semibold text-tx-secondary">' + esc(label) + '</span>' + controlHtml + '</label>';
}

// Standard field control class list used by the bulk-create sheet inputs/selects.
const ORDO_FORM_CONTROL_CLASSES = 'mt-1 h-10 w-full rounded-lg border border-bd-default bg-white px-3 text-[13px]';

// Checkbox list row (bulk module selection).
// opts: { attr, value, checked, title, subtitle, trailing }
function CheckboxRow(opts){
  const o = opts || {};
  const esc = window.ORDO_UI_COMPONENTS.escapeHtml;
  return '<label class="flex items-center gap-3 px-4 py-3 hover:bg-bg-secondary">'
    + '<input type="checkbox" ' + o.attr + '="' + esc(o.value) + '" ' + (o.checked ? 'checked' : '') + ' class="w-4 h-4 rounded border-bd-default text-brand-primary">'
    + '<span class="min-w-0 flex-1">'
    + '<span class="block text-[13px] font-semibold text-tx-primary truncate">' + esc(o.title) + '</span>'
    + '<span class="block text-[11px] text-tx-tertiary">' + esc(o.subtitle) + '</span>'
    + '</span>'
    + '<span class="text-[12px] text-tx-secondary whitespace-nowrap">' + esc(o.trailing) + '</span>'
    + '</label>';
}

// <option> list builder. items: [{ value, label }], opts: { placeholder }
function OptionList(items, opts){
  const o = opts || {};
  const esc = window.ORDO_UI_COMPONENTS.escapeHtml;
  const head = o.placeholder != null ? '<option value="">' + esc(o.placeholder) + '</option>' : '';
  return head + (items || []).map(function(it){
    return '<option value="' + esc(it.value) + '">' + esc(it.label) + '</option>';
  }).join('');
}

window.ORDO_UI_COMPONENTS = Object.assign(window.ORDO_UI_COMPONENTS || {}, {
  FormField,
  CheckboxRow,
  OptionList
});
