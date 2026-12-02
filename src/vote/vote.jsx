import React from 'react';
import { useNavigate } from 'react-router-dom';
import { connectToGroup } from '../groupSocket.js';

function getFriends() {
    const players = JSON.parse(localStorage.getItem('players') || '["You", "Kate", "Conner", "Lily"]');
    return players
        .filter((name) => name !== 'You')
        .map((name) => ({ name: name, progress: 0 }));
}

export function Vote() {
    const groupCode = localStorage.getItem('groupCode');
    const [restaurants, setRestaurants] = React.useState([]);
    const [index, setIndex] = React.useState(0);
    const [yesVotes, setYesVotes] = React.useState([]);
    const [finished, setFinished] = React.useState(false);
    const [progress, setProgress] = React.useState({ voted: 0, playerCount: 0 });
    const [friends, setFriends] = React.useState(getFriends());
    const [error, setError] = React.useState('');
    const navigate = useNavigate();

    const restaurant = restaurants[index];

    // GETS THE RESTAURANT LIST FROM THE SERVICE
    React.useEffect(() => {
        fetch(`/api/group/${groupCode}/restaurants`)
            .then((response) => response.json())
            .then((list) => {
                if (Array.isArray(list)) {
                    setRestaurants(list);
                } else {
                    setError(list.msg);
                }
            });
    }, []);

    // FAKE FRIEND PROGRESS UNTIL THE WEBSOCKET
    React.useEffect(() => {
        if (restaurants.length === 0) return;

        const timer = setInterval(() => {
            setFriends((current) => {
                const updated = current.map((friend) => ({ ...friend }));
                const notDone = updated.filter((friend) => friend.progress < restaurants.length);
                if (notDone.length > 0) {
                    const pick = notDone[Math.floor(Math.random() * notDone.length)];
                    pick.progress++;
                }
                return updated;
            });
        }, 1500);

        return () => clearInterval(timer);
    }, [restaurants]);

    // THE WEBSOCKET TELLS US EVERY TIME SOMEONE IN THE GROUP FINISHES VOTING
    React.useEffect(() => {
        async function checkVotes() {
            const response = await fetch(`/api/group/${groupCode}/results`);
            const results = await response.json();
            setProgress({ voted: results.voted, playerCount: results.playerCount });
        }

        const socket = connectToGroup(groupCode, (message) => {
            if (message.type === 'subscribed') {
                // CATCHES ANYONE WHO VOTED BEFORE WE CONNECTED
                checkVotes();
            } else if (message.type === 'voted') {
                setProgress({ voted: message.voted, playerCount: message.playerCount });
            }
        });

        return () => socket.close();
    }, []);

    // EVERYONE IS DONE SO EVERY SCREEN GOES TO THE RESULTS
    React.useEffect(() => {
        if (finished && progress.playerCount > 0 && progress.voted >= progress.playerCount) {
            navigate('/results');
        }
    }, [finished, progress]);

    async function vote(yes) {
        let votes = yesVotes;
        if (yes) {
            votes = [...yesVotes, restaurant.name];
            setYesVotes(votes);
        }

        if (index + 1 < restaurants.length) {
            setIndex(index + 1);
        } else {
            const response = await fetch(`/api/group/${groupCode}/vote`, {
                method: 'POST',
                body: JSON.stringify({ votes: votes }),
                headers: { 'Content-Type': 'application/json' },
            });
            setProgress(await response.json());
            setFinished(true);
        }
    }

    if (error) {
        return <main className="vote"><p className="text-danger">{error}</p></main>;
    }

    if (!restaurant && !finished) {
        return <main className="vote"><h3>Loading restaurants...</h3></main>;
    }

    return (
        <main className="vote">
            {finished ? (
                <h3>You're done! Waiting for everyone else to finish...</h3>
            ) : (
                <>
                    <div>
                        <h3>Restaurant {index + 1} of {restaurants.length}</h3>
                    </div>

                    <div className="card">
                        <img className="card-img-top" src={restaurant.image} alt={restaurant.name} />

                        <div className="card-body">
                            <h3>{restaurant.name}</h3>
                            <span>{restaurant.price}</span>
                            <span>{restaurant.cuisine}</span>
                            <span>{restaurant.distance}</span>
                            <span>{restaurant.address}</span>
                        </div>
                    </div>

                    <div className="vote-buttons">
                        <button className="btn btn-danger" onClick={() => vote(false)}>NO</button>
                        <button className="btn btn-success" onClick={() => vote(true)}>YES</button>
                    </div>
                </>
            )}

            <p>{progress.voted} of {progress.playerCount} people have voted</p>

            <div className="status">
                {friends.map((friend) => (
                    <span key={friend.name}>
                        <b>{friend.name}: </b>
                        {friend.progress >= restaurants.length ? 'Done' : friend.progress + '/' + restaurants.length}
                    </span>
                ))}
            </div>
        </main>
    );
}
