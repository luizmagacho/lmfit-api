import { pickWholesale } from './products.service';

describe('pickWholesale', () => {
  it('ignora zero e vazio e cai para o varejo', () => {
    expect(pickWholesale(90, 0, 0)).toBe(90);
    expect(pickWholesale(90, undefined, null)).toBe(90);
  });

  it('usa o primeiro atacado preenchido (variação antes do produto)', () => {
    expect(pickWholesale(90, 0, 70)).toBe(70);
    expect(pickWholesale(90, 65, 70)).toBe(65);
  });
});
