
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime
import uuid
import os
import json

class Exercise(BaseModel):
    name: str
    sets: Optional[int] = None
    reps: Optional[str] = None
    duration: Optional[str] = None
    rest: Optional[str] = None
    description: str

class Workout(BaseModel):
    id: str = str(uuid.uuid4())
    userId: str
    title: str
    description: str
    duration: str
    difficulty: str  
    category: str
    goal: str
    exercises: List[Exercise]
    dateRecommended: str = datetime.now().isoformat()
    dateCompleted: Optional[str] = None
    completed: bool = False

class WorkoutStorage:
    def __init__(self, storage_dir: str = "data/workouts"):
        self.storage_dir = storage_dir
        os.makedirs(storage_dir, exist_ok=True)
    
    def _get_user_file(self, userId: str) -> str:
        return os.path.join(self.storage_dir, f"workouts_{userId}.json")
    
    def get_user_workouts(self, userId: str) -> List[Dict]:
        file_path = self._get_user_file(userId)
        if not os.path.exists(file_path):
            return []
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                return json.load(f)
        except:
            return []
    
    def save_user_workouts(self, userId: str, workouts: List[Dict]):
        file_path = self._get_user_file(userId)
        with open(file_path, 'w', encoding='utf-8') as f:
            json.dump(workouts, f, ensure_ascii=False, indent=2, default=str)
    
    def add_workout(self, userId: str, workout: Dict) -> Dict:
        workouts = self.get_user_workouts(userId)
        if 'id' not in workout:
            workout['id'] = str(uuid.uuid4())
        workout['userId'] = userId
        workout['dateRecommended'] = datetime.now().isoformat()
        workouts.append(workout)
        self.save_user_workouts(userId, workouts)
        return workout
    
    def add_multiple_workouts(self, userId: str, workouts: List[Dict]) -> List[Dict]:
        added = []
        for workout in workouts:
            added.append(self.add_workout(userId, workout))
        return added
    
    def mark_completed(self, userId: str, workoutId: str) -> Optional[Dict]:
        workouts = self.get_user_workouts(userId)
        for i, w in enumerate(workouts):
            if w['id'] == workoutId:
                workouts[i]['completed'] = True
                workouts[i]['dateCompleted'] = datetime.now().isoformat()
                self.save_user_workouts(userId, workouts)
                return workouts[i]
        return None
        