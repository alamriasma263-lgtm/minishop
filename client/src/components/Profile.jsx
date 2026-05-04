import React, { useState, useEffect } from "react";
import axios from "axios";

function Profile() {
  const [ip, setIp] = useState(null);
  const [country, setCountry] = useState(null);
  const [region, setRegion] = useState(null);

  const getGeoLocationData = async () => {
    try {
      const response = await axios.get(import.meta.env.VITE_LOCATION_API_KEY);
      setIp(response.data.ip);
      setCountry(response.data.location.country);
      setRegion(response.data.location.region);
    } catch (error) {
      console.error("Error fetching geolocation data:", error.message);
    }
  };

  useEffect(() => {
    getGeoLocationData();
  }, []);

  return (
    <div>
      <h6>IP Address: {ip}</h6>
      <h6>Country: {country}</h6>
      <h6>Region: {region}</h6>
    </div>
  );
}

export default Profile;