import { useEffect } from 'react';
import OrderTraceTimeline from './components/OrderTraceTimeline/OrderTraceTimeline';
import { useOrderTraceStore } from './components/OrderTraceTimeline/useOrderTraceStore';

function App() {
	useEffect(() => {
		useOrderTraceStore.getState().setSpans([
			// Main order creation process
			{
				id: '1',
				name: 'createOrder',
				service: 'OrderService',
				startTime: 0,
				endTime: 2500,
				status: 'success',
				properties: {
					orderId: 'ORD-2025-001234',
					customerId: 'CUST-789456',
					totalAmount: 299.99,
					currency: 'USD',
				},
			},

			// Customer validation phase
			{
				id: '2',
				parentId: '1',
				name: 'validateCustomer',
				service: 'Salesforce',
				startTime: 50,
				endTime: 200,
				status: 'success',
				properties: {
					customerId: 'CUST-789456',
					creditScore: 750,
					accountStatus: 'active',
				},
			},
			{
				id: '3',
				parentId: '2',
				name: 'checkCreditLimit',
				service: 'PaymentGateway',
				startTime: 80,
				endTime: 180,
				status: 'success',
				properties: {
					creditLimit: 5000,
					currentBalance: 150,
					availableCredit: 4850,
				},
			},

			// Inventory management
			{
				id: '4',
				parentId: '1',
				name: 'checkInventory',
				service: 'InventoryService',
				startTime: 200,
				endTime: 400,
				status: 'success',
				properties: {
					items: [
						{ sku: 'PROD-001', quantity: 2, available: 15 },
						{ sku: 'PROD-002', quantity: 1, available: 3 },
					],
				},
			},
			{
				id: '5',
				parentId: '4',
				name: 'reserveInventory',
				service: 'InventoryService',
				startTime: 350,
				endTime: 450,
				status: 'success',
				properties: {
					reservationId: 'RES-12345',
					expiresAt: '2025-07-27T14:30:00Z',
				},
			},

			// Pricing and promotions
			{
				id: '6',
				parentId: '1',
				name: 'calculatePricing',
				service: 'PricingEngine',
				startTime: 450,
				endTime: 650,
				status: 'success',
				properties: {
					basePrice: 329.99,
					discount: 30.0,
					tax: 24.0,
					finalPrice: 323.99,
				},
			},
			{
				id: '7',
				parentId: '6',
				name: 'applyPromotions',
				service: 'PromotionService',
				startTime: 500,
				endTime: 600,
				status: 'success',
				properties: {
					promotionCode: 'SUMMER25',
					discountType: 'percentage',
					discountValue: 10,
				},
			},

			// Payment processing
			{
				id: '8',
				parentId: '1',
				name: 'processPayment',
				service: 'Stripe',
				startTime: 650,
				endTime: 1200,
				status: 'success',
				properties: {
					paymentMethod: 'credit_card',
					transactionId: 'txn_1234567890',
					amount: 323.99,
					status: 'succeeded',
				},
			},
			{
				id: '9',
				parentId: '8',
				name: 'authorizePayment',
				service: 'Stripe',
				startTime: 700,
				endTime: 900,
				status: 'success',
				properties: {
					authCode: 'AUTH-789456',
					cardLast4: '1234',
				},
			},
			{
				id: '10',
				parentId: '8',
				name: 'capturePayment',
				service: 'Stripe',
				startTime: 950,
				endTime: 1150,
				status: 'success',
				properties: {
					captureId: 'cap_1234567890',
					capturedAmount: 323.99,
				},
			},

			// Subscription and billing setup
			{
				id: '11',
				parentId: '1',
				name: 'createSubscription',
				service: 'Aria',
				startTime: 1200,
				endTime: 1800,
				status: 'error',
				properties: {
					error: 'Connection timeout',
					retryCount: 2,
					subscriptionType: 'premium',
				},
			},
			{
				id: '12',
				parentId: '11',
				name: 'setupBillingProfile',
				service: 'BillingService',
				startTime: 1250,
				endTime: 1450,
				status: 'warning',
				properties: {
					billingCycle: 'monthly',
					nextBillDate: '2025-08-27',
				},
			},
			{
				id: '13',
				parentId: '11',
				name: 'configureAutoRenewal',
				service: 'Aria',
				startTime: 1500,
				endTime: 1700,
				status: 'error',
				properties: {
					error: 'Service unavailable',
					autoRenewal: false,
				},
			},

			// Fulfillment and shipping
			{
				id: '14',
				parentId: '1',
				name: 'createShipment',
				service: 'FulfillmentService',
				startTime: 1800,
				endTime: 2100,
				status: 'success',
				properties: {
					shipmentId: 'SHIP-456789',
					carrier: 'FedEx',
					trackingNumber: '1234567890123456',
					estimatedDelivery: '2025-07-30',
				},
			},
			{
				id: '15',
				parentId: '14',
				name: 'calculateShipping',
				service: 'ShippingCalculator',
				startTime: 1820,
				endTime: 1920,
				status: 'success',
				properties: {
					weight: 2.5,
					dimensions: '12x8x6',
					shippingCost: 15.99,
					method: 'ground',
				},
			},
			{
				id: '16',
				parentId: '14',
				name: 'generateShippingLabel',
				service: 'FedEx API',
				startTime: 1950,
				endTime: 2050,
				status: 'success',
				properties: {
					labelUrl: 'https://fedex.com/label/123456',
					format: 'PDF',
				},
			},

			// Notifications and communication
			{
				id: '17',
				parentId: '1',
				name: 'sendNotifications',
				service: 'NotificationService',
				startTime: 2100,
				endTime: 2300,
				status: 'success',
				properties: {
					channels: ['email', 'sms'],
					templates: ['order_confirmation', 'shipping_notification'],
				},
			},
			{
				id: '18',
				parentId: '17',
				name: 'sendOrderConfirmation',
				service: 'EmailService',
				startTime: 2120,
				endTime: 2200,
				status: 'success',
				properties: {
					emailId: 'email_789456123',
					recipient: 'customer@example.com',
					delivered: true,
				},
			},
			{
				id: '19',
				parentId: '17',
				name: 'sendSMSNotification',
				service: 'TwilioSMS',
				startTime: 2220,
				endTime: 2280,
				status: 'success',
				properties: {
					messageId: 'SM1234567890',
					phoneNumber: '+1234567890',
					status: 'delivered',
				},
			},

			// Analytics and tracking
			{
				id: '20',
				parentId: '1',
				name: 'logAnalytics',
				service: 'AnalyticsService',
				startTime: 2300,
				endTime: 2450,
				status: 'success',
				properties: {
					events: [
						'order_created',
						'payment_processed',
						'inventory_reserved',
					],
					sessionId: 'sess_abc123def456',
				},
			},
			{
				id: '21',
				parentId: '20',
				name: 'updateCustomerProfile',
				service: 'CustomerDataPlatform',
				startTime: 2350,
				endTime: 2420,
				status: 'success',
				properties: {
					lastOrderDate: '2025-07-27',
					totalOrders: 5,
					lifetimeValue: 1299.95,
				},
			},
			{
				id: '22',
				parentId: '1',
				name: 'WTF',
				service: 'Aria',
				startTime: 2300,
				endTime: 2450,
				status: 'success',
				properties: {
					error: 'All good now',
					retryCount: 2,
					subscriptionType: 'premium',
				},
			},
			{
				id: '23',
				parentId: '22',
				name: 'WTF 2',
				service: 'Aria',
				startTime: 2320,
				endTime: 2400,
				status: 'warning',
				properties: {
					error: 'All good now',
					retryCount: 2,
					subscriptionType: 'premium',
				},
			},
			{
				id: '24',
				parentId: '23',
				name: 'WTF 2',
				service: 'Aria',
				startTime: 2320,
				endTime: 2400,
				status: 'warning',
				properties: {
					error: 'All good now',
					retryCount: 2,
					subscriptionType: 'premium',
				},
			},
		]);
	}, []);

	return (
		<div style={{ height: '100vh', overflow: 'hidden' }}>
			<OrderTraceTimeline />
		</div>
	);
}

export default App;
