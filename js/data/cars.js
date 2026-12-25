/* Catálogo de carros fictícios.
   cv/kgfm: potência e torque; rpmT/rpmP: rotação de torque e de potência
   máximos; red: limite do conta-giros; grip: aderência dos pneus de série.
   0-100, velocidade máxima e tempo nos 402 m não ficam aqui: são medidos
   pelo próprio motor de física em racing.js. */
(function (SR) {
  'use strict';
  SR.data = SR.data || {};
  SR.data.cars = {
    pioneer:   { make: 'Paxley',  model: 'Pioneer',    year: 1949, price: 300,  cv: 92,  kgfm: 23, kg: 1430, cc: 3540, cyl: 6, rpmT: 1600, rpmP: 3500, red: 4300, gears: [2.80, 1.60, 1], final: 4.1, grip: .78, shift: .55, body: 'sedan49' },
    hauler:    { make: 'Dorsett', model: 'Hauler',     year: 1953, price: 380,  cv: 104, kgfm: 26, kg: 1440, cc: 3780, cyl: 6, rpmT: 1700, rpmP: 3600, red: 4400, gears: [2.94, 1.68, 1], final: 4.1, grip: .76, shift: .55, body: 'pickup53' },
    skyway:    { make: 'Colton',  model: 'Skyway',     year: 1955, price: 560,  cv: 123, kgfm: 26, kg: 1470, cc: 4200, cyl: 8, rpmT: 2100, rpmP: 4200, red: 5000, gears: [2.80, 1.60, 1], final: 3.9, grip: .80, shift: .52, body: 'fins55' },
    weekender: { make: 'Paxley',  model: 'Weekender',  year: 1957, price: 680,  cv: 143, kgfm: 30, kg: 1610, cc: 4640, cyl: 8, rpmT: 2200, rpmP: 4300, red: 5000, gears: [2.80, 1.60, 1], final: 3.9, grip: .82, shift: .50, body: 'wagon57' },
    hiboy:     { make: 'Harlan',  model: 'Hi-Boy',     year: 1934, price: 850,  cv: 123, kgfm: 22, kg: 1080, cc: 3920, cyl: 8, rpmT: 2300, rpmP: 4400, red: 5200, gears: [2.80, 1.60, 1], final: 3.8, grip: .82, shift: .48, body: 'hotrod34' },
    baroness:  { make: 'Regent',  model: 'Baroness',   year: 1959, price: 1200, cv: 248, kgfm: 46, kg: 2080, cc: 6400, cyl: 8, rpmT: 2600, rpmP: 4500, red: 5000, gears: [2.60, 1.52, 1], final: 3.5, grip: .84, shift: .50, body: 'fins59' },
    kestrel:   { make: 'Wexford', model: 'Kestrel',    year: 1962, price: 1450, cv: 180, kgfm: 30, kg: 1290, cc: 4730, cyl: 8, rpmT: 2800, rpmP: 4900, red: 5600, gears: [2.54, 1.89, 1.51, 1], final: 3.7, grip: .86, shift: .42, body: 'compact62' },
    monsoon:   { make: 'Colton',  model: 'Monsoon',    year: 1964, price: 1900, cv: 222, kgfm: 40, kg: 1590, cc: 6370, cyl: 8, rpmT: 3000, rpmP: 4900, red: 5500, gears: [2.56, 1.91, 1.48, 1], final: 3.55, grip: .90, shift: .40, body: 'muscle64' },
    palomino:  { make: 'Harlan',  model: 'Palomino',   year: 1966, price: 2300, cv: 211, kgfm: 31, kg: 1330, cc: 5000, cyl: 8, rpmT: 3500, rpmP: 5800, red: 6500, gears: [2.78, 1.93, 1.36, 1], final: 3.9, grip: .93, shift: .37, body: 'pony66' },
    brigand:   { make: 'Dorsett', model: 'Brigand',    year: 1968, price: 2900, cv: 269, kgfm: 44, kg: 1620, cc: 7000, cyl: 8, rpmT: 3300, rpmP: 5200, red: 5800, gears: [2.65, 1.93, 1.39, 1], final: 3.55, grip: .97, shift: .36, body: 'muscle68' },
    vandal:    { make: 'Regent',  model: 'Vandal 440', year: 1969, price: 3700, cv: 294, kgfm: 45, kg: 1610, cc: 7210, cyl: 8, rpmT: 3700, rpmP: 5500, red: 6200, gears: [2.65, 1.93, 1.39, 1], final: 3.7, grip: 1.03, shift: .34, body: 'fast69' },
    fang:      { make: 'Wexford', model: 'Black Fang', year: 1970, price: 5200, cv: 314, kgfm: 45, kg: 1540, cc: 7500, cyl: 8, rpmT: 4000, rpmP: 6000, red: 6700, gears: [2.60, 1.90, 1.40, 1], final: 3.8, grip: 1.10, shift: .30, body: 'fang70' }
  };
  for (const id in SR.data.cars) SR.data.cars[id].id = id;
})(window.SR = window.SR || {});
