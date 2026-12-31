import { ConflictException } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { Types } from 'mongoose';
import { UpdateIdentityDto } from './dto/update-identity.dto';
import { TenantsService } from './tenants.service';

const errors = (body: object) => validate(plainToInstance(UpdateIdentityDto, body));

describe('UpdateIdentityDto', () => {
  it('recusa nome em branco', async () => {
    expect(await errors({ name: '   ' })).toHaveLength(1);
  });

  it('aceita título vazio, que volta ao padrão', async () => {
    expect(await errors({ name: 'LM Confecções', catalogTitle: '' })).toHaveLength(0);
  });

  it('normaliza e valida o endereço', async () => {
    expect(await errors({ slug: ' LMConfeccoes ' })).toHaveLength(0);
    expect(await errors({ slug: 'lm confecções' })).toHaveLength(1);
    expect(await errors({ slug: '-lm' })).toHaveLength(1);
  });
});

describe('TenantsService.updateIdentity', () => {
  const id = new Types.ObjectId();
  const setup = (taken: boolean) => {
    const tenant = { _id: id, slug: 'lmfit', name: 'LMFit Store', previousSlugs: [] as string[] };
    const update = jest.fn(() => ({ exec: async () => ({ ...tenant, slug: 'lmconfeccoes' }) }));
    const model = {
      findById: () => ({ exec: async () => tenant }),
      exists: async () => (taken ? { _id: new Types.ObjectId() } : null),
      findByIdAndUpdate: update,
    };
    const service = Object.create(TenantsService.prototype) as TenantsService;
    Object.assign(service, { tenantModel: model, slugCache: new Map() });
    return { service, update };
  };

  it('guarda o endereço antigo ao trocar', async () => {
    const { service, update } = setup(false);
    await service.updateIdentity(String(id), { slug: 'lmconfeccoes' });
    expect(update).toHaveBeenCalledWith(
      String(id),
      { $set: { slug: 'lmconfeccoes', previousSlugs: ['lmfit'] } },
      { new: true },
    );
  });

  it('recusa endereço de outra loja ou reservado', async () => {
    const busy = setup(true);
    await expect(busy.service.updateIdentity(String(id), { slug: 'muza' })).rejects.toBeInstanceOf(ConflictException);
    const free = setup(false);
    await expect(free.service.updateIdentity(String(id), { slug: 'api' })).rejects.toBeInstanceOf(ConflictException);
    expect(free.update).not.toHaveBeenCalled();
  });
});
