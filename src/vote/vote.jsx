import React from 'react';
import { useNavigate } from 'react-router-dom';
import { connectToGroup } from '../groupSocket.js';

export function Vote() {
    const groupCode = localStorage.getItem('groupCode');
    const userName = localStorage.getItem('userName');
    // THE REAL PEOPLE IN THE GROUP, SAVED BY THE WAITING PAGE
    const players = JSON.parse(localStorage.getItem('players') || '[]');
    const [restaurants, setRestaurants] = React.useState([]);
    const [index, setIndex] = React.useState(0);
    const [yesVotes, setYesVotes] = React.useState([]);
    const [finished, setFinished] = React.useState(false);
    const [progress, setProgress] = React.useState({ voted: 0, playerCount: 0 });
    const [whoVoted, setWhoVoted] = React.useState([]);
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

    // THE WEBSOCKET TELLS US EVERY TIME SOMEONE IN THE GROUP FINISHES VOTING
    React.useEffect(() => {
        // SAME NAMES AS THE WAITING PAGE SO WE CAN MATCH THEM TO THE PLAYERS
        function showWhoVoted(emails) {
            setWhoVoted(emails.map((email) => (email === userName ? 'You' : email.split('@')[0])));
        }

        async function checkVotes() {
            const response = await fetch(`/api/group/${groupCode}/results`);
            const results = await response.json();
            if (!response.ok) {
                setError(results.msg);
                return;
            }
            setProgress({ voted: results.voted, playerCount: results.playerCount });
            showWhoVoted(results.whoVoted);
        }

        const socket = connectToGroup(groupCode, (message) => {
            if (message.type === 'subscribed') {
                // CATCHES ANYONE WHO VOTED BEFORE WE CONNECTED
                checkVotes();
            } else if (message.type === 'error') {
                setError(message.msg);
            } else if (message.type === 'voted') {
                setProgress({ voted: message.voted, playerCount: message.playerCount });
                showWhoVoted(message.whoVoted);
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
                {players.filter((name) => name !== 'You').map((name) => (
                    <span key={name}>
                        <b>{name}: </b>
                        {whoVoted.includes(name) ? 'Done' : 'Voting...'}
                    </span>
                ))}
            </div>
        </main>
    );
}
