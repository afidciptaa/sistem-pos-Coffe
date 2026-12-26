export const rp = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');

export const fmtQueue = (n) => 'A-' + String(n).padStart(3, '0');

function escapeExcelCell(val) {
  let str = String(val ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = "'" + str;
  }
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function exportFinanceToExcel({ ledger, financeTab, shopName }) {
  const salesRows = ledger.filter((l) => l.type === 'in');
  const purchaseRows = ledger.filter((l) => l.type === 'out');
  const rows = financeTab === 'sales' ? salesRows : financeTab === 'purchases' ? purchaseRows : ledger;
  const labelMap = { sales: 'Penjualan', purchases: 'Pembelian_Stok', all: 'Semua_Mutasi' };
  const totalIn = rows.filter((r) => r.type === 'in').reduce((s, r) => s + r.amount, 0);
  const totalOut = rows.filter((r) => r.type === 'out').reduce((s, r) => s + r.amount, 0);

  const tableRows = rows
    .map(
      (r, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>${escapeExcelCell(r.time)}</td>
      <td>${r.type === 'in' ? 'Penjualan (Masuk)' : 'Pembelian / Beban (Keluar)'}</td>
      <td>${escapeExcelCell(r.category)}</td>
      <td>${escapeExcelCell(r.desc)}</td>
      <td style="text-align:right;">${r.type === 'in' ? r.amount : -r.amount}</td>
    </tr>`
    )
    .join('');

  const html = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
    <head><meta charset="UTF-8" /></head>
    <body>
      <h3>Laporan ${labelMap[financeTab].replace('_', ' ')} - ${escapeExcelCell(shopName)}</h3>
      <table border="1" cellspacing="0" cellpadding="6">
        <thead style="background:#204028; color:#F4DDB4; font-weight:bold;">
          <tr><th>No</th><th>Jam</th><th>Jenis</th><th>Kategori</th><th>Keterangan</th><th>Nominal (Rp)</th></tr>
        </thead>
        <tbody>
          ${tableRows}
          <tr style="font-weight:bold; background:#FAF3E6;">
            <td colspan="5" style="text-align:right;">Total Bersih</td>
            <td style="text-align:right;">${totalIn - totalOut}</td>
          </tr>
        </tbody>
      </table>
    </body>
    </html>`;

  const blob = new Blob(['\uFEFF', html], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const today = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `Laporan_${labelMap[financeTab]}_${shopName}_${today}.xls`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  return a.download;
}
