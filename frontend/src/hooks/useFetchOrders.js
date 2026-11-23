import { useState, useEffect } from 'react';
import axios from 'axios';

export default function useFetchOrders(statuses, data = null) {
  const [ loading, setLoading ] = useState(true);
  const [ orders, setOrders ] = useState([]);
  const [ allOrderItems, setAllOrderItems ] = useState([]);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const orders = await axios.get("http://localhost:5000/admin/orders", {
          params: {
            status: statuses
          },
          paramsSerializer: { indexes: null }
        });
        setOrders(orders.data);
        console.log(orders.data);
        
        const orderItems = await axios.get("http://localhost:5000/admin/orders/items", {
          params: {
            status: statuses
          }, 
          paramsSerializer: { indexes: null }
        });
        setAllOrderItems(orderItems.data);
      } catch (err) {
        console.log(err);
        setOrders([]);
        setAllOrderItems([]);
      } finally {
        setLoading(false);
      }
    }
    fetchOrders();
  }, [statuses, data]);

  return { loading, orders, allOrderItems };
}