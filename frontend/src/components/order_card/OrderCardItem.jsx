import {React, useEffect, useState } from 'react';
import axios from 'axios';

const OrderCardItem = ({setDialogOpen, setTargetWeight, setOrderItemId, setOrderId, ...props}) => {
  const readyStatusId = 3;

  const handleOnClick = () => {
    setOrderItemId(props.orderItemId);
    setTargetWeight(props.quantity);
    setOrderId(props.orderId);
    setDialogOpen(true);
  }

  return (
    <li>
      <label className={props.statusId == readyStatusId ? "item ready" : "item"}>{props.productName} ({props.quantity} kg)
        <button onClick={handleOnClick} disabled={props.statusId == readyStatusId ? true : false}>
          Verify
        </button>
      </label>
    </li>
  )
}

export default OrderCardItem