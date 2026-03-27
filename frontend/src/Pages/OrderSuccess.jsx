import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import api from '../axios.service/authService';

const PAYMENT_PENDING_KEY = 'payment_pending_details';

const OrderSuccess = () => {
    const [searchParams] = useSearchParams();
    const location = useLocation();
    const navigate = useNavigate();
    const [status, setStatus] = useState('loading'); // 'loading' | 'success' | 'error' | 'no-payment'
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (location.state?.orderSuccess) {
            setStatus('success');
            return;
        }

        const paymentIntentId = searchParams.get('payment_intent');
        const redirectStatus = searchParams.get('redirect_status');

        if (redirectStatus === 'succeeded' && paymentIntentId) {
            let pending;
            try {
                const raw = sessionStorage.getItem(PAYMENT_PENDING_KEY);
                pending = raw ? JSON.parse(raw) : null;
            } catch (_) {
                pending = null;
            }

            if (pending) {
                api.post('/orders/create', {
                    shippingAddress: pending.shippingAddress || 'Manual verification required',
                    paymentMethod: 'Stripe',
                    totalAmount: pending.totalAmount ?? pending.amount,
                    timeSlot: pending.timeSlot,
                    location: pending.location,
                    paymentIntentId,
                })
                    .then(() => {
                        sessionStorage.removeItem(PAYMENT_PENDING_KEY);
                        setStatus('success');
                    })
                    .catch((err) => {
                        console.error('Order creation failed after redirect', err);
                        setStatus('error');
                        setMessage(err.response?.data?.message || 'Order creation failed. Please contact support.');
                    });
            } else {
                setStatus('success');
            }
        } else if (!paymentIntentId && !redirectStatus) {
            setStatus('no-payment');
        } else {
            setStatus('error');
            setMessage(redirectStatus === 'failed' ? 'Payment failed.' : 'Invalid return from payment.');
        }
    }, [searchParams]);

    if (status === 'loading') {
        return (
            <div className="min-h-screen bg-slate-900 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-purple-500/20 border-t-purple-500 rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-slate-400">Completing your order...</p>
                </div>
            </div>
        );
    }

    if (status === 'no-payment') {
        return (
            <div className="min-h-screen bg-slate-900 flex items-center justify-center">
                <div className="text-center max-w-md">
                    <p className="text-slate-400 mb-6">No payment data found.</p>
                    <button onClick={() => navigate('/')} className="btn-primary">Go to Home</button>
                </div>
            </div>
        );
    }

    if (status === 'error') {
        return (
            <div className="min-h-screen bg-slate-900 flex items-center justify-center">
                <div className="text-center max-w-md">
                    <div className="text-5xl mb-4">⚠️</div>
                    <h2 className="text-xl font-bold text-white mb-2">Something went wrong</h2>
                    <p className="text-red-400 mb-6">{message}</p>
                    <div className="flex gap-3 justify-center">
                        <button onClick={() => navigate('/cart')} className="btn-secondary">Back to Cart</button>
                        <button onClick={() => navigate('/')} className="btn-primary">Home</button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-900 flex items-center justify-center section-padding">
            <div className="text-center max-w-lg">
                <div className="text-6xl mb-6">✅</div>
                <h1 className="text-3xl font-bold text-white mb-3">Order placed successfully</h1>
                <p className="text-slate-400 mb-8">Thank you for your purchase. We will process your order shortly.</p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <button onClick={() => navigate('/dashboard')} className="btn-primary">View orders</button>
                    <button onClick={() => navigate('/products')} className="btn-secondary">Continue shopping</button>
                </div>
            </div>
        </div>
    );
};

export default OrderSuccess;
