import React from 'react'

const Profile = () => {
  return (
    <>
      <FontLinks/>
      <div className="main-page">
        <div className="main-app">
          <Sidebar/>
          <main className="main-content">
            <h1 className="main-title">Profile</h1>
        
          </main>
        </div>
      </div>
    </>
  )
}

export default Profile