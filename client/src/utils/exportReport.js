const sanitizeCsvCell = (value) => {
  if (value === null || value === undefined) return '';
  let str = String(value);

  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }

  if (/[",\n\r]/.test(str)) {
    str = `"${str.replace(/"/g, '""')}"`;
  }

  return str;
};

export const exportTransactionsToCSV = (transactions, selectedMonth = 'all') => {
  if (!Array.isArray(transactions) || transactions.length === 0) {
    return false;
  }

  const headers = ['Date', 'Title', 'Type', 'Category', 'Amount (INR)', 'Note'];

  const rows = transactions.map((tx) => {
    const formattedDate = tx.date ? new Date(tx.date).toISOString().split('T')[0] : '';
    return [
      sanitizeCsvCell(formattedDate),
      sanitizeCsvCell(tx.title),
      sanitizeCsvCell(tx.type),
      sanitizeCsvCell(tx.category),
      sanitizeCsvCell(Number(tx.amount).toFixed(2)),
      sanitizeCsvCell(tx.note || ''),
    ].join(',');
  });

  const csvContent = `\uFEFF${[headers.join(','), ...rows].join('\n')}`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `financial-report-${selectedMonth || 'all'}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return true;
};
