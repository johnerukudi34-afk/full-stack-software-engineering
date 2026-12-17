import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { UsersService } from '../users/users.service';
import { CreateCommunityDto } from './dto/create-community.dto';
import { Community, CommunityDocument } from './schemas/community.schema';
import { Membership, MembershipDocument } from './schemas/membership.schema';

function slugify(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\\u0300-\\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

@Injectable()
export class CommunitiesService {
  constructor(
    @InjectModel(Community.name) private readonly communityModel: Model<CommunityDocument>,
    @InjectModel(Membership.name) private readonly membershipModel: Model<MembershipDocument>,
    private readonly usersService: UsersService,
  ) {}

  async create(dto: CreateCommunityDto): Promise<CommunityDocument> {
    await this.usersService.findOne(dto.createdBy);
    const baseSlug = slugify(dto.name) || 'community';
    let slug = baseSlug;
    let suffix = 1;

    while (await this.communityModel.exists({ slug })) {
      suffix += 1;
      slug = `${baseSlug}-${suffix}`;
    }

    const community = await new this.communityModel({
      name: dto.name,
      slug,
      description: dto.description,
      type: dto.type,
      createdBy: dto.createdBy,
    }).save();

    await new this.membershipModel({
      community: community._id,
      user: new Types.ObjectId(dto.createdBy),
      role: 'admin',
    }).save();

    return community;
  }

  async findOne(id: string): Promise<CommunityDocument> {
    const community = await this.communityModel.findById(id).exec();
    if (!community) throw new NotFoundException(`Community with ID ${id} not found`);
    return community;
  }

  async addMember(communityId: string, userId: string): Promise<MembershipDocument> {
    await this.findOne(communityId);
    await this.usersService.findOne(userId);
    return new this.membershipModel({
      community: new Types.ObjectId(communityId),
      user: new Types.ObjectId(userId),
      role: 'member',
    }).save();
  }
}
