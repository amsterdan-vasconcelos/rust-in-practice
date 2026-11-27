use thiserror::Error;

#[derive(Debug, Clone, Copy)]
pub struct Pagination {
    limit: u32,
    offset: u32,
}

#[derive(Debug, Error)]
#[error("limit deve estar entre 1 e 100")]
pub struct PaginationError;

impl Pagination {
    pub const DEFAULT_LIMIT: u32 = 50;
    pub const MAX_LIMIT: u32 = 100;

    pub fn new(limit: u32, offset: u32) -> Result<Self, PaginationError> {
        if !(1..=Self::MAX_LIMIT).contains(&limit) {
            return Err(PaginationError);
        }
        Ok(Self { limit, offset })
    }

    pub fn limit(self) -> u32 {
        self.limit
    }
    pub fn offset(self) -> u32 {
        self.offset
    }
    pub fn fetch_limit(self) -> u32 {
        self.limit + 1
    }
}

impl Default for Pagination {
    fn default() -> Self {
        Self {
            limit: Self::DEFAULT_LIMIT,
            offset: 0,
        }
    }
}

#[derive(Debug)]
pub struct Page<T> {
    pub items: Vec<T>,
    pub pagination: Pagination,
    pub has_more: bool,
}

impl<T> Page<T> {
    pub fn from_fetched(mut items: Vec<T>, pagination: Pagination) -> Self {
        let has_more = items.len() > pagination.limit() as usize;
        items.truncate(pagination.limit() as usize);
        Self {
            items,
            pagination,
            has_more,
        }
    }
}

#[cfg(test)]
mod tests {
    use crate::shared::pagination::*;

    #[test]
    fn rejects_limits_outside_supported_range() {
        for limit in [0, 101, u32::MAX] {
            assert!(
                Pagination::new(limit, 0).is_err(),
                "limite inválido aceito: {limit}"
            );
        }
    }

    #[test]
    fn accepts_boundary_limits_and_preserves_maximum_offset() {
        for limit in [1, 50, 100] {
            let pagination =
                Pagination::new(limit, u32::MAX).expect("a paginação deveria ser válida");
            assert_eq!(pagination.limit(), limit);
            assert_eq!(pagination.fetch_limit(), limit + 1);
            assert_eq!(pagination.offset(), u32::MAX);
        }
    }

    #[test]
    fn defaults_to_fifty_items_starting_at_zero() {
        let pagination = Pagination::default();
        assert_eq!(pagination.limit(), 50);
        assert_eq!(pagination.offset(), 0);
        assert_eq!(pagination.fetch_limit(), 51);
    }

    #[test]
    fn extra_record_marks_next_page_and_is_removed_from_items() {
        let pagination = Pagination::new(2, 3).unwrap();
        let page = Page::from_fetched(vec![10, 20, 30], pagination);
        assert_eq!(page.items, [10, 20]);
        assert!(page.has_more);
        assert_eq!(page.pagination.limit(), 2);
        assert_eq!(page.pagination.offset(), 3);
    }

    #[test]
    fn empty_partial_and_exact_pages_have_no_next_page() {
        let pagination = Pagination::new(2, 3).unwrap();
        for items in [vec![], vec![10], vec![10, 20]] {
            let page = Page::from_fetched(items.clone(), pagination);
            assert_eq!(page.items, items);
            assert!(
                !page.has_more,
                "não deveria haver próxima página: {items:?}"
            );
            assert_eq!(page.pagination.limit(), 2);
            assert_eq!(page.pagination.offset(), 3);
        }
    }
}
