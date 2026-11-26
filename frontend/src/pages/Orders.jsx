import React, { useRef, useState, useEffect } from 'react';
import Sidebar from '../components/sidebar/Sidebar.jsx'
import FontLinks from '../components/FontLinks.jsx';
import Searchbar from '../components/searchbar/Searchbar.jsx';
import OrderDetailsDialog from '../components/dialogs/OrderDetailsDialog.jsx';
import useFetchOrders from '../hooks/useFetchOrders.js';
import FilterButton from '../components/FilterButton.jsx';
import { createColumnHelper } from '@tanstack/react-table';
import Table from '../components/Table.jsx';
import useHandleDialog from '../hooks/useHandleDialog.js';
import axios from 'axios';

const Orders = () => {
  const [ orderItems, setOrderItems ] = useState([]);
  const [ totalAmount, setTotalAmount ] = useState(0);
  const [ customer, setCustomer ] = useState({
    username: "",
    full_name: "",
    email: "",
    phone_no: ""
  });  
  const [ status, setStatus ] = useState(["pending"]);
  const [ data, setData ] = useState(null);
  const { loading, orders, allOrderItems } = useFetchOrders(status, data);
  const [ globalFilter, setGlobalFilter ] = useState("");
  const itemsDialog = useRef(null);
  const { setDialogOpen } = useHandleDialog(itemsDialog.current);
  const [ columnVisibility, setColumnVisibility ] = useState({
    order_no: true,
    order_date: true,
    completed_date: false,
    cancel_date: false,
    total_amount: true,
    username: true,
    user_id: false,
    actions: true
  }) 

  const showOrderDetailsDialog = async (orderId, customerId, totalAmount) => {
    setDialogOpen(true);
    const items = allOrderItems.filter((i) => {
      return i.order_id == orderId;
    });
    setOrderItems(items);

    setTotalAmount(totalAmount);

    const customerDetails = await axios.get(`http://localhost:5000/admin/customers/${customerId}`);
    setCustomer(customerDetails.data);
  }

  if (loading) {
    return <div>Loading...</div>
  }

  const columnHelper = createColumnHelper();

  const columns = [
    columnHelper.accessor("order_no" ,{
      header: "Order no",
      cell: (props) => <p>{props.getValue()}</p>
    }),
    columnHelper.accessor("order_date" ,{
      header: "Order date",
      cell: (props) => <p>{new Date(props.getValue()).toLocaleDateString()}</p>
    }),
    columnHelper.accessor("completed_date" ,{
      header: "Completed date",
      cell: (props) => <p>{new Date(props.getValue()).toLocaleDateString()}</p>
    }),
    columnHelper.accessor("cancel_date" ,{
      header: "Cancel date",
      cell: (props) => <p>{new Date(props.getValue()).toLocaleDateString()}</p>
    }),
    columnHelper.accessor("total_amount" ,{
      header: "Total amount",
      cell: (props) => <p>₱{props.getValue()}</p>
    }),
    columnHelper.accessor("username" ,{
      header: "User",
      cell: (props) => <p>{props.getValue()}</p>
    }),
    columnHelper.accessor("user_id" ,{
      header: "User ID",
      cell: (props) => <p>{props.getValue()}</p>
    }),
    columnHelper.display({
      header: "Actions",
      cell: row => {
        return <button onClick={() => {showOrderDetailsDialog(row.row.original.order_id, row.row.original.user_id, row.row.original.total_amount)}}>View</button>
      }
    }),
  ]

  return (
    <>
      <FontLinks/>
      <div className="main-page">
        <div className="main-app">

          <Sidebar/>

          <main className="main-content">
            <h1 className="main-title">Orders</h1>
            <Searchbar globalFilter={globalFilter} setGlobalFilter={setGlobalFilter}/>

            <div className="filters" role="tablist" aria-label="Filter orders">
              <FilterButton status={status} filterValue="pending" filterName="Pending" onClick={() => {setStatus(["pending"]); setColumnVisibility({...columnVisibility, completed_date: false, cancel_date: false})}}/>
              <FilterButton status={status} filterValue="completed" filterName="Completed" onClick={() => {setStatus(["completed"]); setColumnVisibility({...columnVisibility, completed_date: true, cancel_date: false})}}/>
              <FilterButton status={status} filterValue="cancelled" filterName="Cancelled" onClick={() => {setStatus(["cancelled"]); setColumnVisibility({...columnVisibility, cancel_date: true, completed_date: false}) }}/>
            </div>
            <Table data={orders} columns={columns} globalFilter={globalFilter} setGlobalFilter={setGlobalFilter} columnVisibility={columnVisibility}/>
          </main>
        </div>
      </div>
      
      <OrderDetailsDialog ref={itemsDialog} orderItems={orderItems} customer={customer} totalAmount={totalAmount} setData={setData} setDialogOpen={setDialogOpen}/>
    </>
  )
}

export default Orders