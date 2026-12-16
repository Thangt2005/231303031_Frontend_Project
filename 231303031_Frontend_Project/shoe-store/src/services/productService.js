// Tải danh sách sản phẩm từ json-server.
const API_URL = 'http://localhost:3001/products';

export async function getProducts() {
  const response = await fetch(API_URL);
  if (!response.ok) {
    throw new Error('Không tải được danh sách sản phẩm (HTTP ' + response.status + ').');
  }
  return response.json();
}
