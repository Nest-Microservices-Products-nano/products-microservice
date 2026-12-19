import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';

const COMPANY_A = 'aaaaaaaaaaaaaaaaaaaaaaaa';
const COMPANY_B = 'bbbbbbbbbbbbbbbbbbbbbbbb';

// REQ-HARDEN-001: findOne/update/remove exigen companyId — un producto de la
// compania A no puede leerse, actualizarse ni borrarse con companyId de B, y
// sin companyId el handler rechaza con 400 en vez de buscar globalmente.
describe('ProductsService companyId obligatorio', () => {
  const exec = jest.fn();
  const productModel = {
    findOne: jest.fn(() => ({ lean: jest.fn(() => ({ exec })) })),
    updateOne: jest.fn(async () => ({})),
  };
  const counterModel = {};
  let service: ProductsService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new ProductsService(productModel as never, counterModel as never);
  });

  it('findOne sin companyId rechaza con 400', async () => {
    const err = await service.findOne(1, undefined as never).catch((e) => e);
    expect(err.getError()).toMatchObject({ message: 'companyId is required', status: 400 });
    expect(productModel.findOne).not.toHaveBeenCalled();
  });

  it('update sin companyId rechaza con 400', async () => {
    const err = await service.update(1, { id: 1, name: 'x' } as never).catch((e) => e);
    expect(err.getError()).toMatchObject({ message: 'companyId is required', status: 400 });
    expect(productModel.updateOne).not.toHaveBeenCalled();
  });

  it('remove sin companyId rechaza con 400', async () => {
    const err = await service.remove(1, undefined as never).catch((e) => e);
    expect(err.getError()).toMatchObject({ message: 'companyId is required', status: 400 });
    expect(productModel.updateOne).not.toHaveBeenCalled();
  });

  it('findOne con companyId de otra compania da NotFound', async () => {
    exec.mockResolvedValue(null);
    const err = await service.findOne(1, COMPANY_B).catch((e) => e);
    expect(err.getError()).toMatchObject({ status: 404 });
  });

  it('update con companyId de otra compania no toca el producto de A', async () => {
    exec.mockResolvedValue(null);
    const err = await service.update(1, { id: 1, companyId: COMPANY_B, name: 'x' } as never).catch((e) => e);
    expect(err.getError()).toMatchObject({ status: 404 });
    expect(productModel.updateOne).not.toHaveBeenCalled();
  });

  it('remove con companyId de otra compania no toca el producto de A', async () => {
    exec.mockResolvedValue(null);
    const err = await service.remove(1, COMPANY_B).catch((e) => e);
    expect(err.getError()).toMatchObject({ status: 404 });
    expect(productModel.updateOne).not.toHaveBeenCalled();
  });
});

describe('ProductsController propaga la exigencia', () => {
  const service = {
    findOne: jest.fn(async () => ({})),
    update: jest.fn(async () => ({})),
    remove: jest.fn(async () => ({})),
  };
  let controller: ProductsController;

  beforeEach(() => {
    jest.clearAllMocks();
    controller = new ProductsController(service as never);
  });

  it('find_one_product pasa el companyId del payload al service', async () => {
    await controller.findOne({ id: 5, companyId: COMPANY_A });
    expect(service.findOne).toHaveBeenCalledWith(5, COMPANY_A);
  });

  it('delete_product pasa el companyId del payload al service', async () => {
    await controller.remove({ id: 5, companyId: COMPANY_A });
    expect(service.remove).toHaveBeenCalledWith(5, COMPANY_A);
  });
});
