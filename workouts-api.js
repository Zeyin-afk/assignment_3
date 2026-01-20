// workouts-api.js

document.addEventListener('DOMContentLoaded', function() {

    const workoutsList = document.getElementById('workoutsList');
    const workoutForm = document.getElementById('addWorkoutForm');
    const noWorkoutsMessage = document.getElementById('noWorkoutsMessage');

    const API_URL = 'http://localhost:3000/workouts'; // твой сервер

    // ====== Функция загрузки всех тренировок ======
    async function loadWorkouts() {
        if (!workoutsList) return;

        workoutsList.innerHTML = '';
        try {
            const res = await fetch(API_URL);
            const workouts = await res.json();

            if (workouts.length === 0) {
                if (noWorkoutsMessage) noWorkoutsMessage.style.display = 'block';
                return;
            } else {
                if (noWorkoutsMessage) noWorkoutsMessage.style.display = 'none';
            }

            workouts.forEach(workout => {
                const item = document.createElement('div');
                item.className = 'list-group-item list-group-item-action d-flex justify-content-between align-items-center';
                item.innerHTML = `
                    <div>
                        <h5 class="mb-1">${workout.name || 'Без названия'} — ${workout.type}</h5>
                        <p class="mb-1">Продолжительность: ${workout.duration} мин</p>
                        <small class="text-muted">${workout.createdAt ? 'Добавлено: ' + new Date(workout.createdAt).toLocaleDateString('ru-RU') : ''}</small>
                    </div>
                    <button type="button" class="btn btn-sm btn-outline-danger delete-btn-workout" data-id="${workout._id}">Удалить</button>
                `;
                const deleteBtn = item.querySelector('button');
                deleteBtn.addEventListener('click', async () => {
                    try {
                        const response = await fetch(`${API_URL}/${workout._id}`, { 
                            method: 'DELETE' 
                        });
                        
                        if (!response.ok) {
                            const errorData = await response.json();
                            throw new Error(errorData.message || 'Failed to delete workout');
                        }
                        
                        loadWorkouts(); // обновляем список
                    } catch (err) {
                        console.error('Ошибка удаления тренировки:', err);
                        alert('Ошибка при удалении тренировки: ' + err.message);
                    }
                });
                workoutsList.appendChild(item);
            });
        } catch (err) {
            console.error('Ошибка загрузки тренировок:', err);
            if (noWorkoutsMessage) {
                noWorkoutsMessage.textContent = 'Ошибка при загрузке тренировок. Проверьте подключение к серверу.';
                noWorkoutsMessage.style.display = 'block';
            }
        }
    }

    // ====== Добавление новой тренировки ======
    if (workoutForm) {
        workoutForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            e.stopPropagation();

            if (!workoutForm.checkValidity()) {
                workoutForm.classList.add('was-validated');
                return;
            }

            const nameInput = document.getElementById('workoutName');
            const typeInput = document.getElementById('workoutType');
            const durationInput = document.getElementById('workoutDuration');

            // Validation
            if (!nameInput.value.trim()) {
                alert('Пожалуйста, введите название тренировки');
                return;
            }

            if (parseInt(durationInput.value) <= 0) {
                alert('Продолжительность должна быть положительным числом!');
                return;
            }

            const newWorkout = {
                name: nameInput.value.trim(),
                type: typeInput.value,
                duration: parseInt(durationInput.value)
            };

            try {
                const response = await fetch(API_URL, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(newWorkout)
                });

                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.message || 'Failed to add workout');
                }

                workoutForm.reset();
                workoutForm.classList.remove('was-validated');
                loadWorkouts(); // обновляем список после добавления
            } catch (err) {
                console.error('Ошибка добавления тренировки:', err);
                alert('Ошибка при добавлении тренировки: ' + err.message);
            }
        });
    }

    // ====== Инициализация ======
    if (workoutsList) loadWorkouts();

});
