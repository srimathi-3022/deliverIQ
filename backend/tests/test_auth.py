import pytest
from auth import hash_password, verify_password

def test_password_hashing():
    password = "test_password_123"
    hashed = hash_password(password)

    assert hashed != password
    assert len(hashed) > len(password)

def test_password_verification():
    password = "test_password_123"
    hashed = hash_password(password)

    assert verify_password(password, hashed) == True

def test_wrong_password_verification():
    password = "test_password_123"
    wrong_password = "wrong_password"
    hashed = hash_password(password)

    assert verify_password(wrong_password, hashed) == False
