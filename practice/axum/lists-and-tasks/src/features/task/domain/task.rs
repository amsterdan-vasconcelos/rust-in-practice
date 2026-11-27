use crate::features::list::domain::list_id::ListId;

use crate::features::task::domain::{
    task_description::TaskDescription, task_id::TaskId, task_name::TaskName,
};

#[derive(Debug, Clone)]
pub struct Task {
    pub id: TaskId,
    pub list_id: ListId,
    pub name: TaskName,
    pub description: Option<TaskDescription>,
}
