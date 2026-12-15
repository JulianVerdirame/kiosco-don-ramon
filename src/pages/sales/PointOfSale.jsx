import { useState, useEffect } from 'react';
import { Row, Col, Card, Button, Table, Form, Badge, Alert } from 'react-bootstrap';
import api from '../../services/apiClient';
import { saveSale } from '../../services/salesService';
import { ShoppingCart, Search, Trash2 } from 'lucide-react';
import ProductImage from '../../components/common/products/ProductImage';
import { TitleCard } from '../../components/common/TitleCard';

export default function PointOfSale() {
    const [products, setProducts] = useState([]);
    const [loadingProducts, setLoadingProducts] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [cart, setCart] = useState([]);
    const [feedback, setFeedback] = useState(null);

    // Consulta a tabla products vía GET /api/products usando la instancia api de Axios
    const loadProducts = async () => {
        setLoadingProducts(true);
        try {
            const response = await api.get('/products');
            const data = response.data;
            const list = Array.isArray(data) ? data : (data?.data || []);
            setProducts(list.filter(p => p.active !== false));
        } catch (error) {
            console.error('Error al cargar productos:', error);
            setFeedback({
                type: 'danger',
                text: error.message || 'No se pudieron cargar los productos desde el servidor.'
            });
        } finally {
            setLoadingProducts(false);
        }
    };

    // Carga inicial al montar el componente (resuelta dentro del efecto)
    useEffect(() => {
        let active = true;

        const fetchInitialProducts = async () => {
            setLoadingProducts(true);
            try {
                const response = await api.get('/products');
                if (!active) return;
                const data = response.data;
                const list = Array.isArray(data) ? data : (data?.data || []);
                setProducts(list.filter(p => p.active !== false));
            } catch (error) {
                if (!active) return;
                console.error('Error al cargar productos:', error);
                setFeedback({
                    type: 'danger',
                    text: error.message || 'No se pudieron cargar los productos desde el servidor.'
                });
            } finally {
                if (active) {
                    setLoadingProducts(false);
                }
            }
        };

        fetchInitialProducts();

        return () => {
            active = false;
        };
    }, []);

    const filteredProducts = products.filter(prod =>
        prod.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const addToCart = (product) => {
        setFeedback(null);

        if (product.stock < 1) {
            setFeedback({ type: 'warning', text: `El producto "${product.name}" no tiene stock disponible.` });
            return;
        }

        const existingItem = cart.find(item => item.productId === product.id);
        if (existingItem && existingItem.quantity + 1 > product.stock) {
            setFeedback({ type: 'warning', text: `No hay más stock disponible para "${product.name}" (máx. ${product.stock}).` });
            return;
        }

        setCart(prevCart => {
            const itemInCart = prevCart.some(item => item.productId === product.id);
            if (itemInCart) {
                return prevCart.map(item =>
                    item.productId === product.id
                        ? { ...item, quantity: item.quantity + 1, subtotal: (item.quantity + 1) * item.unitPrice }
                        : item
                );
            }

            return [...prevCart, {
                productId: product.id,
                productName: product.name,
                unitPrice: Number(product.price),
                quantity: 1,
                subtotal: Number(product.price),
                maxStock: product.stock
            }];
        });
    };

    const removeFromCart = (productId) => {
        setFeedback(null);
        setCart(prevCart => prevCart.filter(item => item.productId !== productId));
    };

    const total = cart.reduce((acc, item) => acc + item.subtotal, 0);

    // Registra venta en backend vía POST /api/sales y actualiza stock desde BD
    const handleConfirmSale = async () => {
        if (cart.length === 0 || submitting) return;

        setSubmitting(true);
        setFeedback(null);

        const result = await saveSale({ items: cart });

        if (result.success) {
            setFeedback({ type: 'success', text: '¡Venta confirmada con éxito y stock actualizado!' });
            setCart([]);
            await loadProducts();
        } else {
            setFeedback({ type: 'danger', text: result.error || 'Hubo un error al procesar la venta.' });
        }

        setSubmitting(false);
    };

    return (
        <div className="container-fluid p-4 bg-light min-vh-100">
            <TitleCard
                title="Nueva venta"
                subtitle="Registrá una nueva venta seleccionando los productos"
                icon={ShoppingCart}
            />

            {feedback && (
                <Alert variant={feedback.type} dismissible onClose={() => setFeedback(null)} className="shadow-sm">
                    {feedback.text}
                </Alert>
            )}

            <Row className="g-4">
                {/* Catálogo de productos */}
                <Col md={8}>
                    <Card className="border-0 shadow-sm mb-3">
                        <Card.Body>
                            <div className="position-relative">
                                <Search className="position-absolute text-muted" style={{ top: '12px', left: '14px' }} size={18} />
                                <Form.Control
                                    type="text"
                                    placeholder="Buscar producto..."
                                    className="ps-5"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                        </Card.Body>
                    </Card>

                    <Row xs={1} md={2} lg={4} className="g-3">
                        {loadingProducts ? (
                            <Col xs={12}>
                                <p className="text-center text-muted py-4">Cargando productos...</p>
                            </Col>
                        ) : filteredProducts.length === 0 ? (
                            <Col xs={12}>
                                <p className="text-center text-muted py-4">No se encontraron productos.</p>
                            </Col>
                        ) : (
                            filteredProducts.map(prod => (
                                <Col key={prod.id}>
                                    <Card
                                        className="h-100 border-0 shadow-sm text-center p-2"
                                        style={{ cursor: 'pointer', transition: 'all 0.2s' }}
                                        onClick={() => addToCart(prod)}
                                    >
                                        <Card.Body className="d-flex flex-column align-items-center justify-content-center">
                                            <div className="mb-2">
                                                <ProductImage product={prod} size="large" />
                                            </div>
                                            <Card.Title className="fs-6 fw-bold text-dark mb-1">{prod.name}</Card.Title>
                                            <p className="text-primary fw-bold mb-2">${prod.price}</p>
                                            <Badge bg={prod.stock > prod.minStock ? "light" : "warning"} text="dark" className="border">
                                                Stock: {prod.stock}
                                            </Badge>
                                        </Card.Body>
                                    </Card>
                                </Col>
                            ))
                        )}
                    </Row>
                </Col>

                {/* Carrito de compras */}
                <Col md={4}>
                    <Card className="border-0 shadow-sm">
                        <Card.Header className="bg-white border-0 pt-3">
                            <h5 className="fw-bold mb-0 text-dark">Carrito de compras</h5>
                        </Card.Header>

                        <Card.Body>
                            {cart.length === 0 ? (
                                <div className="text-center py-5 text-muted">
                                    <ShoppingCart size={48} className="mb-2 opacity-25" />
                                    <p className="mb-0">No hay productos en el carrito</p>
                                </div>
                            ) : (
                                <Table hover responsive size="sm" className="align-middle">
                                    <tbody>
                                        {cart.map(item => (
                                            <tr key={item.productId}>
                                                <td>
                                                    <span className="fw-bold d-block">{item.productName}</span>
                                                    <small className="text-muted">${item.unitPrice} x {item.quantity}</small>
                                                </td>
                                                <td className="text-end fw-bold">${item.subtotal}</td>
                                                <td className="text-end">
                                                    <Button
                                                        variant="link"
                                                        className="text-danger p-0"
                                                        onClick={() => removeFromCart(item.productId)}
                                                    >
                                                        <Trash2 size={16} />
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </Table>
                            )}

                            <hr />

                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <span className="fw-bold fs-5">Total:</span>
                                <h3 className="fw-bold text-primary mb-0">${total}</h3>
                            </div>

                            <Button
                                variant="success"
                                className="w-100 py-2 fw-bold bg-success border-0"
                                disabled={cart.length === 0 || submitting}
                                onClick={handleConfirmSale}
                            >
                                {submitting ? 'Confirmando...' : '✓ Confirmar Venta'}
                            </Button>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </div>
    );
}