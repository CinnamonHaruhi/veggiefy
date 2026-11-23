import React from 'react'
import { useContext, useState } from 'react'
import { UserContext } from '../contexts/authContext';
import FontLinks from '../components/FontLinks';
import Sidebar from '../components/sidebar/Sidebar';

const Profile = () => {
  const user = useContext(UserContext);
  const [ formDirty, setFormDirty ] = useState(false);

  return (
    <>
      <FontLinks/>
      <div className="main-page">
        <div className="main-app">
          <Sidebar/>
          <main className="main-content">
            <h1 className="main-title">Profile</h1>
            <form className='profile-form'>
              <div className='profile-main'>
                  <span className="profile-avatar" aria-hidden="true">
                    <svg viewBox="0 0 24 24"><path d="M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5Zm0 2c-4.4 0-8 2.2-8 5v2h16v-2c0-2.8-3.6-5-8-5Z"/></svg>
                  </span>
                  <div>
                    <label htmlFor="username">Username</label>
                    <input name="username" defaultValue={user.username}></input>
                    <p className="profile-role">Veggiefy member</p>
                  </div>
              </div>

              <h3>Personal information</h3>
              <div className='profile-field'>
                <label htmlFor="full-name">Full name</label>
                <input name="full-name" defaultValue={user.full_name}></input>
              </div>

              <h3>Contact details</h3>
              <div className='profile-field'>
                <label htmlFor="email">Email</label>
                <input name="email" defaultValue={user.email}></input>
              </div>

              <div className='profile-field'>
                <label htmlFor="phone-no">Phone no</label>
                <input name="phone-no" defaultValue={user.phone_no}></input>
              </div>

              <button className="dialog-btn dialog-btn-dark" disabled={!formDirty}>Save</button>
            </form>
          </main>
        </div>
      </div>
    </>
  )
}

export default Profile