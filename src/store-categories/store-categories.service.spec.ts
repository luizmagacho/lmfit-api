import { Types } from 'mongoose';
import { slugify, StoreCategoriesService } from './store-categories.service';

const tenant = new Types.ObjectId().toString();

describe('StoreCategoriesService', () => {
  it('gera slug sem acento', () => {
    expect(slugify('Verão & Praia')).toBe('verao-praia');
  });

  it('não entrega ao site uma subcategoria inativa', async () => {
    const off = { _id: new Types.ObjectId(), active: false, name: 'Muza' };
    const model = { find: () => ({ sort: () => ({ lean: () => ({ exec: async () => [off] }) }) }) };
    const service = new StoreCategoriesService(model as never, {} as never);
    await expect(service.listPublic(tenant)).resolves.toEqual([]);
  });

  it('recusa destaque que não é do lojista', async () => {
    const model = { countDocuments: async () => 0, updateMany: jest.fn() };
    const service = new StoreCategoriesService(model as never, {} as never);
    await expect(service.setHighlights(tenant, [new Types.ObjectId().toString()])).rejects.toThrow();
    expect(model.updateMany).not.toHaveBeenCalled();
  });
});
