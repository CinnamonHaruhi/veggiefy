import React, { useEffect, useState } from 'react'
import { socket } from '../../socket.js'
import axios from 'axios';

const WeightDialog = ({ ref, setDialogOpen, targetWeight, orderItemId, orderId, setData }) => {
  const preparingStatusId = 2;
  const readyStatusId = 3;

  const [ weight, setWeight ] = useState();
  useEffect(() => {
    socket.on('load-cell-output', (data) => {
      setWeight(data);
    });
  }, []);

  if (weight == null) {
    return (
      <dialog ref={ref}>
        <div>Weighing scale disconnected</div>
        <button onClick={() => {setDialogOpen(false)}}>Close</button>
      </dialog>
    )
  }

  const setOrderStatus = async () => {
    const allItemsReady =  await axios.get(`http://localhost:5000/admin/orders/${orderId}/items/ready`);

    if (allItemsReady.data) {
      axios.put(`http://localhost:5000/admin/orders/${orderId}?statusId=${readyStatusId}`); 
      return;
    } 

    axios.put(`http://localhost:5000/admin/orders/${orderId}?statusId=${preparingStatusId}`); 
  }

  const setItemStatusToReady = async () => {
    const res = await axios.put(`http://localhost:5000/admin/orders/${orderId}/items/${orderItemId}?statusId=${readyStatusId}`);
    setDialogOpen(false);
    setOrderStatus();
    setData(res.data);
  }

  return (
    <dialog ref={ref}>
      <div>Target weight: {targetWeight} kg +/- 2%</div>
      <div>Weight: {weight * 1000} kg</div>
        <button onClick={setItemStatusToReady}>Verify</button>
      
      <button onClick={() => {setDialogOpen(false)}}>Close</button>
    </dialog>
  )
}

export default WeightDialog