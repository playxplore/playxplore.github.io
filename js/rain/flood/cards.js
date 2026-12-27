// How a row is written, on the cards in the street and in the display
const eur = (x) => (typeof x === 'number' ? `${x.toLocaleString('en')} €` : x === 'NaN' ? 'NaN €' : String(x)), km = (x) => (typeof x === 'number' ? `${x.toLocaleString('en')} km` : `${x} km`);
export const lines = (row) => ({ type: row.type, no: `#${row.no}`, year: String(row.year), km: km(row.km), price: eur(row.price), note: row.note || '' });
