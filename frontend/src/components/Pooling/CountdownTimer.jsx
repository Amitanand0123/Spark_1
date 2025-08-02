import React, { useState, useEffect } from 'react';

const CountdownTimer = ({ expiryTimestamp, isConfirmed }) => {
    console.log(expiryTimestamp);
    
    // Calculate expiry time once and store it
    const [expiryTime] = useState(() => {
        const hours = Math.floor(parseFloat(expiryTimestamp));
        const minutes = Math.round((parseFloat(expiryTimestamp) - hours) * 100);
        const totalMinutes = hours * 60 + minutes;
        return new Date().getTime() + (totalMinutes * 60 * 1000);
    });
    
    const calculateTimeLeft = () => {
        const difference = expiryTime - new Date().getTime();
        let timeLeft = {};
        
        if (difference > 0) {
            timeLeft = {
                hours: Math.floor(difference / (1000 * 60 * 60)), // Natural number
                minutes: Math.floor((difference / (1000 * 60)) % 60),
                seconds: Math.floor((difference / 1000) % 60),
            };
        }
        
        return timeLeft;
    };
    
    const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());
    
    useEffect(() => {
        if (isConfirmed) return;
        
        const timer = setInterval(() => {
            setTimeLeft(calculateTimeLeft());
        }, 1000);
        
        return () => clearInterval(timer);
    }, [isConfirmed, expiryTime]);
    
    if (isConfirmed) {
        return <div className="text-xl font-bold text-green-800">Confirmed</div>;
    }
    
    // Check if time has expired
    if (Object.keys(timeLeft).length === 0) {
        return (
            <div className="text-2xl font-bold text-walmart-blue">
                <span>Time's up!</span>
            </div>
        );
    }
    
    return (
        <div className="text-2xl font-bold text-walmart-blue">
            {String(timeLeft.hours).padStart(2, '0')} : {String(timeLeft.minutes).padStart(2, '0')} : {String(timeLeft.seconds).padStart(2, '0')}
        </div>
    );
};

export default CountdownTimer;