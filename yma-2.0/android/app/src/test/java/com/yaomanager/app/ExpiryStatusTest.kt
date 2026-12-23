package com.yaomanager.app

import com.yaomanager.app.model.ExpiryStatus
import com.yaomanager.app.model.InventoryBatch
import org.junit.Assert.assertEquals
import org.junit.Test

class ExpiryStatusTest {
    @Test
    fun calculatesExpiryStatusCorrectly() {
        val expired = InventoryBatch("1", "黑糖珍珠", "B1", "1kg", "保温锅", -0.5)
        val expiringSoon = InventoryBatch("2", "四季春茶汤", "B2", "3L", "保温桶", 2.0)
        val normal = InventoryBatch("3", "海盐奶盖", "B3", "2L", "冷藏台", 18.0)

        assertEquals(ExpiryStatus.EXPIRED, expired.expiryStatus())
        assertEquals(ExpiryStatus.EXPIRING_SOON, expiringSoon.expiryStatus())
        assertEquals(ExpiryStatus.NORMAL, normal.expiryStatus())
    }
}
