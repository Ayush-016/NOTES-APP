from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.database import get_db
from app.models import Note, User
from app.schemas import (
    NoteCreate,
    NoteResponse,
    NoteShare
)

from app.utils.dependencies import get_current_user

router = APIRouter(
    prefix="/notes",
    tags=["Notes"]
)

@router.post("/", response_model=NoteResponse)
def create_note(
    note: NoteCreate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    new_note = Note(
        title=note.title,
        content=note.content,
        owner_id=current_user.id
    )

    db.add(new_note)
    db.commit()
    db.refresh(new_note)

    return new_note

@router.get("/", response_model=list[NoteResponse])
def get_notes(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    notes = db.query(Note).filter(
        Note.owner_id == current_user.id
    ).all()

    return notes

@router.get("/{id}", response_model=NoteResponse)
def get_note(
    id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    note = db.query(Note).filter(
        Note.id == id
    ).first()

    if not note:
        raise HTTPException(
            status_code=404,
            detail="Note not found"
        )

    allowed = (
        note.owner_id == current_user.id
        or current_user in note.shared_users
    )

    if not allowed:
        raise HTTPException(
            status_code=403,
            detail="Not authorized"
        )

    return note

@router.put("/{id}", response_model=NoteResponse)
def update_note(
    id: int,
    updated_note: NoteCreate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    note = db.query(Note).filter(
        Note.id == id,
        Note.owner_id == current_user.id
    ).first()

    if not note:
        raise HTTPException(
            status_code=404,
            detail="Note not found"
        )

    note.title = updated_note.title
    note.content = updated_note.content

    db.commit()
    db.refresh(note)

    return note

@router.delete("/{id}")
def delete_note(
    id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    note = db.query(Note).filter(
        Note.id == id,
        Note.owner_id == current_user.id
    ).first()

    if not note:
        raise HTTPException(
            status_code=404,
            detail="Note not found"
        )

    db.delete(note)
    db.commit()

    return {
        "message": "Note deleted successfully"
    }

@router.post("/{id}/share")
def share_note(
    id: int,
    data: NoteShare,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    note = db.query(Note).filter(
        Note.id == id,
        Note.owner_id == current_user.id
    ).first()

    if not note:
        raise HTTPException(
            status_code=404,
            detail="Note not found"
        )

    target_user = db.query(User).filter(
        User.email == data.share_with_email
    ).first()

    if not target_user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    if target_user in note.shared_users:
        raise HTTPException(
            status_code=400,
            detail="Note already shared"
        )

    note.shared_users.append(target_user)

    db.commit()

    return {
        "message": "Note shared successfully"
    }

@router.get("/search/")
def search_notes(
    q: str,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    notes = db.query(Note).filter(
        Note.owner_id == current_user.id,
        or_(
            Note.title.contains(q),
            Note.content.contains(q)
        )
    ).all()

    return notes