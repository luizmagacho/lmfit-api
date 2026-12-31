import { ForbiddenException } from '@nestjs/common';
import { UsersService } from './users.service';

const OWNER = '69f91952d9a256cc770d7431';

describe('proteção da conta do dono da plataforma', () => {
  const model = { findOneAndUpdate: jest.fn(), findOneAndDelete: jest.fn() };
  const service = Object.create(UsersService.prototype) as UsersService;
  Object.assign(service, { userModel: model });

  it('outro administrador não troca a senha nem apaga', async () => {
    await expect(service.update('t', OWNER, { password: 'nova-senha' }, 'outro')).rejects.toBeInstanceOf(ForbiddenException);
    await expect(service.update('t', OWNER, { role: 'staff' })).rejects.toBeInstanceOf(ForbiddenException);
    await expect(service.remove('t', OWNER, 'outro')).rejects.toBeInstanceOf(ForbiddenException);
    expect(model.findOneAndUpdate).not.toHaveBeenCalled();
    expect(model.findOneAndDelete).not.toHaveBeenCalled();
  });
});
