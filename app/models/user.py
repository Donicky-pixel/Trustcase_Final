from enum import Enum

class SystemRole(str, Enum):
    ADMIN = 'admin'
    USER = 'user'

class IdentityType(str, Enum):
    CLIENT = 'client'
    FREELANCER = 'freelancer'
    HYBRID = 'hybrid'

class KycStatus(str, Enum):
    UNVERIFIED = 'unverified'
    PENDING = 'pending'
    VERIFIED = 'verified'
    REJECTED = 'rejected'
    EXPIRED = 'expired'
